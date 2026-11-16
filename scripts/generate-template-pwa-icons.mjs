import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const templatesRoot = path.join(repoRoot, 'templates');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map(ch => ch + ch).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// 5x5 bitmap glyphs for crisp brand monogram inside generated PNG icons
const GLYPHS = {
  A: ['01110', '10001', '11111', '10001', '10001'],
  B: ['11110', '10001', '11110', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  F: ['11111', '10000', '11110', '10000', '10000'],
  G: ['01111', '10000', '10111', '10001', '01110'],
  H: ['10001', '10001', '11111', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '11110', '10000', '10000'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  X: ['10001', '01010', '00100', '01010', '10001'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
  Z: ['11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '11001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '01110']
};

function renderPngBuffer({ size, bgHex, accentHex, fgHex, letters, maskable = false }) {
  const [br, bg, bb] = hexToRgb(bgHex);
  const [ar, ag, ab] = hexToRgb(accentHex);
  const [fr, fg, fb] = hexToRgb(fgHex);

  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(rowStride * size);

  const pad = maskable ? 0 : Math.round(size * 0.06);
  const radius = maskable ? 0 : Math.round(size * 0.2);

  // Two-character monogram centered in the tile
  const chars = (letters || 'HC').toUpperCase().slice(0, 2).split('');
  const g0 = GLYPHS[chars[0]] || GLYPHS.H;
  const g1 = GLYPHS[chars[1]] || GLYPHS.C;
  const unit = Math.max(2, Math.floor(size * (maskable ? 0.042 : 0.052)));
  const totalGlyphW = (5 + 1 + 5) * unit;
  const totalGlyphH = 5 * unit;
  const gxStart = Math.floor((size - totalGlyphW) / 2);
  const gyStart = Math.floor((size - totalGlyphH) / 2);

  for (let y = 0; y < size; y++) {
    const rowOff = y * rowStride;
    raw[rowOff] = 0; // filter None
    for (let x = 0; x < size; x++) {
      let inside = x >= pad && x < size - pad && y >= pad && y < size - pad;
      if (inside && radius > 0) {
        const left = pad + radius;
        const right = size - pad - radius - 1;
        const top = pad + radius;
        const bottom = size - pad - radius - 1;
        let dx = 0;
        let dy = 0;
        if (x < left && y < top) { dx = left - x; dy = top - y; }
        else if (x > right && y < top) { dx = x - right; dy = top - y; }
        else if (x < left && y > bottom) { dx = left - x; dy = y - bottom; }
        else if (x > right && y > bottom) { dx = x - right; dy = y - bottom; }
        if (dx * dx + dy * dy > radius * radius) inside = false;
      }

      const px = rowOff + 1 + x * 4;
      if (!inside) {
        raw[px] = 0; raw[px + 1] = 0; raw[px + 2] = 0; raw[px + 3] = 0;
        continue;
      }

      // Check accent top band / corner accent stripe
      let r = br, g = bg, b = bb;
      if (y >= pad && y < pad + Math.round(size * 0.14)) {
        r = ar; g = ag; b = ab;
      }

      // Check monogram bitmap
      if (x >= gxStart && x < gxStart + totalGlyphW && y >= gyStart && y < gyStart + totalGlyphH) {
        const col = Math.floor((x - gxStart) / unit);
        const row = Math.floor((y - gyStart) / unit);
        let lit = false;
        if (col < 5) lit = g0[row]?.[col] === '1';
        else if (col >= 6 && col < 11) lit = g1[row]?.[col - 6] === '1';
        if (lit) {
          r = fr; g = fg; b = fb;
        }
      }

      raw[px] = r; raw[px + 1] = g; raw[px + 2] = b; raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

const TEMPLATE_ICON_PROFILES = {
  enterprise: { bg: '#0f172a', accent: '#1d4ed8', fg: '#ffffff', letters: 'NC', label: 'Nusantara Cloud Enterprise' },
  toko: { bg: '#1e1b18', accent: '#b45309', fg: '#fffbeb', letters: 'KN', label: 'Katalog Nusakarya' },
  portfolio: { bg: '#09090b', accent: '#0284c7', fg: '#f8fafc', letters: 'RF', label: 'Raka Cloud Engineer' },
  editorial: { bg: '#1c1917', accent: '#047857', fg: '#fafaf9', letters: 'KL', label: 'Kala Jurnal' },
  education: { bg: '#1e1b4b', accent: '#6d28d9', fg: '#ffffff', letters: 'AK', label: 'Akademi Sistem' },
  umkm: { bg: '#292018', accent: '#b45309', fg: '#fef3c7', letters: 'WR', label: 'Warung Nusantara' },
  'saas-startup': { bg: '#0f172a', accent: '#0891b2', fg: '#ffffff', letters: 'NV', label: 'Novanet Cloud' },
  'creative-agency': { bg: '#18181b', accent: '#e11d48', fg: '#ffffff', letters: 'AT', label: 'Studio Atelier' }
};

for (const [slug, cfg] of Object.entries(TEMPLATE_ICON_PROFILES)) {
  const iconsDir = path.join(templatesRoot, slug, 'public', 'icons');
  const publicDir = path.join(templatesRoot, slug, 'public');
  fs.mkdirSync(iconsDir, { recursive: true });

  fs.writeFileSync(
    path.join(iconsDir, 'icon-192.png'),
    renderPngBuffer({ size: 192, bgHex: cfg.bg, accentHex: cfg.accent, fgHex: cfg.fg, letters: cfg.letters })
  );
  fs.writeFileSync(
    path.join(iconsDir, 'icon-512.png'),
    renderPngBuffer({ size: 512, bgHex: cfg.bg, accentHex: cfg.accent, fgHex: cfg.fg, letters: cfg.letters })
  );
  fs.writeFileSync(
    path.join(iconsDir, 'maskable-512.png'),
    renderPngBuffer({ size: 512, bgHex: cfg.bg, accentHex: cfg.accent, fgHex: cfg.fg, letters: cfg.letters, maskable: true })
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="${cfg.label}">
  <rect width="128" height="128" rx="28" fill="${cfg.bg}"/>
  <rect width="128" height="18" rx="0" fill="${cfg.accent}"/>
  <text x="64" y="80" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="${cfg.fg}">${cfg.letters}</text>
</svg>\n`;
  fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svg, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), svg, 'utf8');
}

console.log('Generated bespoke PNG (192x192, 512x512, maskable-512) and SVG icons for all 8 templates.');
