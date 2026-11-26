'use strict';

const { existsSync, readdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');

// Forward values and types to the ESM declarations to preserve class and
// symbol identity across both modes.
function writeEntries(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      writeEntries(file);
    } else if (entry.name.endsWith('.d.ts')) {
      const stem = entry.name.slice(0, -'.d.ts'.length);
      const target = path.join(directory, stem + '.d.cts');
      const source =
        '// @ts-ignore TypeScript Node16 models Node without require(esm). Node 26 loads this ESM entry synchronously.\n' +
        `import API = require(${JSON.stringify('./' + stem + '.js')});\n` +
        'export = API;\n';
      if (!existsSync(target) || readFileSync(target, 'utf8') !== source) writeFileSync(target, source);
    }
  }
}

writeEntries(process.argv[2]);
