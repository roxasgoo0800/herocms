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

function getLatestSourceMtimeMs(dir, distDirName) {
  let latest = 0;
  if (!fs.existsSync(dir)) return latest;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === distDirName) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const subLatest = getLatestSourceMtimeMs(full, distDirName);
      if (subLatest > latest) latest = subLatest;
    } else if (entry.isFile()) {
      const mtime = fs.statSync(full).mtimeMs;
      if (mtime > latest) latest = mtime;
    }
  }
  return latest;
}

function stripTimestamps(registryObj) {
  if (!registryObj || !Array.isArray(registryObj.templates)) return null;
  return {
    schemaVersion: registryObj.schemaVersion,
    count: registryObj.count,
    templates: registryObj.templates.map(({ updatedAt, ...rest }) => rest)
  };
}

const shouldBuildAll = process.argv.includes('--build');
const shouldBuildMissing = process.argv.includes('--build-missing');
const shouldBuildChanged = process.argv.includes('--build-changed');
const registryPath = path.join(templatesRoot, 'registry.json');

let existingRegistry = null;
const existingUpdatedMap = new Map();
if (fs.existsSync(registryPath)) {
  try {
    existingRegistry = JSON.parse(fs.readFileSync(registryPath, 'utf-8'));
    for (const item of existingRegistry.templates || []) {
      existingUpdatedMap.set(item.id, item.updatedAt);
    }
  } catch {
    existingRegistry = null;
  }
}

const entries = [];
let builtCount = 0;

for (const dirName of fs.readdirSync(templatesRoot).sort()) {
  const tplDir = path.join(templatesRoot, dirName);
  const manifestPath = path.join(tplDir, 'template.json');
  if (!fs.existsSync(manifestPath)) continue;

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const distRel = manifest.distDir || 'dist';
  const distDir = path.join(tplDir, distRel);
  const entryFile = path.join(distDir, manifest.entryPoint || 'index.html');

  const distMissing = !fs.existsSync(entryFile);
  let sourceChanged = false;
  if (shouldBuildChanged && !distMissing) {
    const distMtimeMs = fs.statSync(entryFile).mtimeMs;
    const srcMtimeMs = getLatestSourceMtimeMs(tplDir, distRel);
    sourceChanged = srcMtimeMs > distMtimeMs;
  }

  let didRebuild = false;
  if (shouldBuildAll || (shouldBuildMissing && distMissing) || (shouldBuildChanged && (distMissing || sourceChanged))) {
    if (!fs.existsSync(path.join(tplDir, 'node_modules'))) {
      console.log(`[templates] Installing dependencies in ${dirName}...`);
      execSync('npm install', { cwd: tplDir, stdio: 'inherit' });
    }
    console.log(`[templates] Building ${dirName}${sourceChanged ? ' (source changed)' : ''}...`);
    execSync('npm run build', { cwd: tplDir, stdio: 'inherit' });
    builtCount += 1;
    didRebuild = true;
  }

  const distReady = fs.existsSync(entryFile);
  const stats = walkStats(distDir);

  entries.push({
    ...manifest,
    distReady,
    builtFileCount: stats.fileCount,
    bundleSizeBytes: stats.totalBytes,
    updatedAt: didRebuild
      ? new Date().toISOString()
      : (existingUpdatedMap.get(manifest.id) || new Date().toISOString())
  });
}

const nextPayload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  count: entries.length,
  templates: entries
};

const prevComparable = stripTimestamps(existingRegistry);
const nextComparable = stripTimestamps(nextPayload);
const registryUnchanged =
  builtCount === 0 &&
  prevComparable !== null &&
  JSON.stringify(prevComparable) === JSON.stringify(nextComparable);

if (registryUnchanged) {
  console.log(`[templates] No template changes detected (${entries.length} templates up-to-date, 0 disk writes).`);
} else {
  fs.writeFileSync(
    registryPath,
    JSON.stringify(nextPayload, null, 2) + '\n',
    'utf-8'
  );
  console.log(`[templates] Updated templates/registry.json (${entries.length} templates, rebuilt ${builtCount}).`);
}
