import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { createHookTsConfig } from '../utils/hook-tsconfig';

const core = path.dirname(require.resolve('@researchdatabox/redbox-core/package.json'));
const existingNodePath = process.env.NODE_PATH?.split(path.delimiter) ?? [];
const nodePaths = [path.resolve(core, '../../node_modules'), path.join(core, 'node_modules'), ...existingNodePath];
const env = {
  ...process.env,
  NODE_PATH: [...new Set(nodePaths.filter(Boolean))].join(path.delimiter),
};
function main(): number {
  const project = createHookTsConfig(process.env.REDBOX_HOOK_TEST_PROJECT ?? 'test/tsconfig.json', true);
  const build = spawnSync(process.execPath, [path.resolve(__dirname, '../../bin/build-test-project.cjs'), project], {
    stdio: 'inherit',
    env,
  });
  if (build.error) throw build.error;
  if (build.status !== 0) return build.status ?? 1;

  const { runCompiledMocha } = require('../../bin/run-compiled-mocha.cjs');
  return runCompiledMocha(process.argv.slice(2), env, project);
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
