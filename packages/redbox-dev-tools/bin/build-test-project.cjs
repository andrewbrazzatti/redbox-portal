'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const configPath = path.resolve(process.argv[2]);
const config = ts.getParsedCommandLineOfConfigFile(configPath, {}, {
  ...ts.sys,
  onUnRecoverableConfigFileDiagnostic: diagnostic => {
    throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
  },
});
const output = config.options.outDir;
if (!output || config.options.noEmit) {
  throw new Error(`Expected an emitting project with an output directory: ${configPath}`);
}
const relativeOutput = path.relative(process.cwd(), output);
if (!/^(?:dist-(?:test|scripts)|\.tmp[/\\][\w-]+)$/.test(relativeOutput)) {
  throw new Error(`Test output must be a dedicated generated directory under the working directory: ${output}`);
}
const parent = path.dirname(output);
fs.mkdirSync(parent, { recursive: true });
if (fs.realpathSync(parent) !== parent) throw new Error(`Refusing to build through a symlink: ${parent}`);
if (fs.lstatSync(output, { throwIfNoEntry: false })?.isSymbolicLink()) {
  throw new Error(`Refusing to build through a symlink: ${output}`);
}

// Build mode leaves old output and can reuse a cache outside the output.
const receipt = path.join(output, '.inputs.json');
const inputs = JSON.stringify({
  project: configPath,
  compiler: ts.version,
  rootDir: config.options.rootDir,
  files: config.fileNames.sort(),
}) + '\n';
const rebuild = !fs.existsSync(receipt) || fs.readFileSync(receipt, 'utf8') !== inputs;
if (rebuild) {
  // The integration runner can mount this directory into the test image.
  if (fs.existsSync(output)) {
    for (const item of fs.readdirSync(output)) {
      fs.rmSync(path.join(output, item), { recursive: true, force: true });
    }
  }
}
const args = [require.resolve('typescript/bin/tsc'), '-b', configPath];
if (rebuild) args.push('--force');
const build = spawnSync(process.execPath, args, {
  stdio: 'inherit',
});
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);
fs.writeFileSync(receipt, inputs);
