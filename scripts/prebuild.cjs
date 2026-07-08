/**
 * Prebuild script — dynamically generates the `exports` field in package.json.
 *
 * Scans `src/` recursively for `index.ts` barrel files and maps each directory
 * to an export entry pointing to its compiled output in `dist/`.
 *
 * All subpath exports always resolve to the directory's `index` file.
 * If `src/index.ts` exists, a root `"."` export is also generated.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const PKG_PATH = path.join(ROOT, 'package.json');

const isPublish = process.argv.includes('--publish');

// ---------------------------------------------------------------------------
// 1. Discover all directories containing an index.{ts,tsx} barrel
// ---------------------------------------------------------------------------

/**
 * Recursively walk `dir` and return relative export paths (e.g. `"."`,
 * `"./core/i18n"`) for every directory that has an `index.ts` or `index.tsx`.
 */
function findBarrelExports(dir, baseDir = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      // Skip hidden directories and node_modules
      if (!entry.name.startsWith('.')) {
        results.push(...findBarrelExports(fullPath, baseDir));
      }
    }
  }

  // Check if THIS directory has a barrel file
  const hasBarrel =
    fs.existsSync(path.join(dir, 'index.ts')) ||
    fs.existsSync(path.join(dir, 'index.tsx'));

  if (hasBarrel) {
    const rel = path.relative(baseDir, dir);
    results.push(
      rel === '' || rel === '.' ? '.' : './' + rel.split(path.sep).join('/'),
    );
  }

  return results;
}

// ---------------------------------------------------------------------------
// 2. Build exports map
// ---------------------------------------------------------------------------

const barrelPaths = findBarrelExports(SRC);

if (barrelPaths.length === 0) {
  console.warn('⚠️  No barrel files (index.ts/tsx) found in src/. Exports will be empty.');
}

const exportMap = {};

for (const p of barrelPaths) {
  const distRoot = p === '.' ? 'index' : p.slice(2) + '/index'; // strip leading "./"

  const typesPath = isPublish 
    ? `./dist/${distRoot}.d.ts` 
    : `./src/${distRoot}.ts`;

  exportMap[p] = {
    types: typesPath,
    import: `./dist/${distRoot}.js`,
    require: `./dist/${distRoot}.js`,
    default: `./dist/${distRoot}.js`,
  };
}

// ---------------------------------------------------------------------------
// 3. Write to package.json
// ---------------------------------------------------------------------------

const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf-8'));

pkg.exports = exportMap;

fs.writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + '\n');

const count = Object.keys(exportMap).length;
console.log(`✅  Generated ${count} export(s) in package.json (${isPublish ? 'PRODUCTION/PUBLISH' : 'DEVELOPMENT'} mode)`);
if (count > 0) {
  for (const [key, value] of Object.entries(exportMap)) {
    console.log(`   ${key} → types: ${value.types} | import: ${value.import}`);
  }
}