import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

describe('redbox-hook-mocha', () => {
  it('compiles a separate hook using shared declarations and validates all selectors', function () {
    this.timeout(30_000);
    const hook = fs.mkdtempSync(path.join(os.tmpdir(), 'redbox-hook-tests-'));
    const runner = path.resolve('bin/run-hook-mocha.js');
    const run = (...args: string[]) => spawnSync(process.execPath, [
      runner, '--no-config', '--no-package', '--fail-zero', ...args,
    ], {
      cwd: hook,
      env: { ...process.env, NODE_PATH: '', REDBOX_HOOK_TEST_PROJECT: 'test/tsconfig.json' },
      encoding: 'utf8',
      timeout: 20_000,
    });
    try {
      fs.mkdirSync(path.join(hook, 'test'));
      fs.writeFileSync(path.join(hook, 'test/tsconfig.json'), JSON.stringify({
        compilerOptions: {
          rootDir: '.',
          outDir: '../dist-test',
          incremental: true,
          target: 'ES2022',
          module: 'NodeNext',
          types: ['node', 'mocha'],
          skipLibCheck: true,
          noEmitOnError: true,
        },
        include: ['*.ts'],
      }));
      fs.writeFileSync(path.join(hook, 'test/shared.test.ts'), `
        import assert from 'node:assert/strict';
        import { nothingLogger } from '@researchdatabox/sails-ng-common';
        it('loads the shared logger', () => assert.equal(typeof nothingLogger, 'object'));
      `);

      const deleted = path.join(hook, 'test/deleted.test.ts');
      fs.writeFileSync(deleted, "it('temporary spec', () => {}); export {};\n");

      const selected = 'dist-test/*.test.js';
      const success = run(selected);
      assert.equal(success.status, 0, success.stdout + success.stderr);
      assert.match(success.stdout, /2 passing/);

      // The overlay defaults to a build-info file outside the output directory.
      fs.unlinkSync(deleted);
      const rebuilt = run(selected);
      assert.equal(rebuilt.status, 0, rebuilt.stdout + rebuilt.stderr);
      assert.match(rebuilt.stdout, /1 passing/);
      assert(!fs.existsSync(path.join(hook, 'dist-test/deleted.test.js')));

      const source = run(selected, 'test/shared.test.ts');
      assert.equal(source.status, 1, source.stdout + source.stderr);
      assert.match(source.stderr, /TypeScript test selector.*"dist-test\/shared\.test\.js"/);
      assert.doesNotMatch(source.stdout, /passing/);

      const missing = run(selected, '--spec', 'dist-test/absent*.test.js');
      assert.equal(missing.status, 1, missing.stdout + missing.stderr);
      assert.match(missing.stderr, /Cannot find any files matching pattern.*absent/);
    } finally {
      fs.rmSync(hook, { recursive: true, force: true });
    }
  });
});
