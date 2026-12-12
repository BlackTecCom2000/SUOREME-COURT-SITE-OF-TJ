const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
}
walk('dist/client');
const manifest = {};
for (const f of files) {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const rel = f.replace(/^dist[\\/]client[\\/]/, '').replace(/\\/g, '/');
  manifest['/' + rel] = 'sha256:' + hash;
}
fs.writeFileSync('manifest.json', JSON.stringify(manifest, null, 2));
console.log('Files:', Object.keys(manifest).length);