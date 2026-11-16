import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const templatesRoot = path.join(repoRoot, 'templates');

function walkStats(dir) {
  let fileCount = 0;
  let totalBytes = 0;
  if (!fs.existsSync(dir)) return { fileCount, totalBytes };
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walkStats(full);
      fileCount += sub.fileCount;
      totalBytes += sub.totalBytes;
    } else if (entry.isFile()) {
      fileCount += 1;
      totalBytes += fs.statSync(full).size;
    }
  }
  return { fileCount, totalBytes };
}

const shouldBuildAll = process.argv.includes('--build');
const shouldBuildMissing = process.argv.includes('--build-missing');
const entries = [];

for (const dirName of fs.readdirSync(templatesRoot).sort()) {
  const tplDir = path.join(templatesRoot, dirName);
  const manifestPath = path.join(tplDir, 'template.json');
  if (!fs.existsSync(manifestPath)) continue;

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const distDir = path.join(tplDir, manifest.distDir || 'dist');
  const entryFile = path.join(distDir, manifest.entryPoint || 'index.html');

  if (shouldBuildAll || (shouldBuildMissing && !fs.existsSync(entryFile))) {
    if (!fs.existsSync(path.join(tplDir, 'node_modules'))) {
      console.log(`[templates] Installing dependencies in ${dirName}...`);
      execSync('npm install', { cwd: tplDir, stdio: 'inherit' });
    }
    console.log(`[templates] Building ${dirName}...`);
    execSync('npm run build', { cwd: tplDir, stdio: 'inherit' });
  }

  const distReady = fs.existsSync(entryFile);
  const stats = walkStats(distDir);

  entries.push({
    ...manifest,
    distReady,
    builtFileCount: stats.fileCount,
    bundleSizeBytes: stats.totalBytes,
    updatedAt: new Date().toISOString()
  });
}

const registryPayload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  count: entries.length,
  templates: entries
};

fs.writeFileSync(
  path.join(templatesRoot, 'registry.json'),
  JSON.stringify(registryPayload, null, 2) + '\n',
  'utf-8'
);

console.log(`[templates] Generated templates/registry.json with ${entries.length} templates.`);
