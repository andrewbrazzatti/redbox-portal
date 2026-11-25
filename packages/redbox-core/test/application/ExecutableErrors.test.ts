import { sourceDirectory } from '../support/source-paths';
import assert from 'node:assert/strict';
import path from 'node:path';
import { Writable } from 'node:stream';
import pino from 'pino';
import sinon from 'sinon';
import { runPortalCli } from '../../src/application/portal';
import * as defaults from '../../src/application/portal/defaults';
import { ConfigurationError } from '../../src/configuration/resolution';
import { ExtensionError } from '../../src/extensions/loading';

describe('executable startup diagnostics', () => {
  for (const error of [
    new ConfigurationError('application', 'extensions', 'invalid declaration'),
    new ExtensionError('redbox-hook-fixture', 'declared dependency is not installed'),
    new Error('mongodb://admin:disposable-secret@database/portal'),
  ]) {
    it(`reports safe ${error.name} diagnostics without exposing provider credentials`, async () => {
      const entries: Record<string, unknown>[] = [];
      const destination = new Writable({
        write(chunk, _encoding, done) {
          entries.push(JSON.parse(chunk.toString()));
          done();
        },
      });
      const sandbox = sinon.createSandbox();
      const exited = new Error('Exit requested');
      try {
        sandbox.stub(process, 'chdir');
        const exit = sandbox.stub(process, 'exit').throws(exited);
        sandbox.stub(pino, 'destination').returns(destination as unknown as ReturnType<typeof pino.destination>);
        sandbox.stub(defaults, 'createDefaultPortalApplication').rejects(error);
        await assert.rejects(
          runPortalCli({
            appPath: path.resolve(sourceDirectory(__dirname), '../../../..'),
            argv: ['--maintenance=indexes:ensure'],
            env: {},
          }),
          exited
        );
        sinon.assert.calledOnceWithExactly(exit, 1);
      } finally {
        sandbox.restore();
      }
      assert.equal(entries.length, 1);
      const [diagnostic] = entries;
      assert.equal(diagnostic.msg, 'Fastify startup or maintenance failed.');
      assert.equal(diagnostic.name, error.name);
      assert.equal(
        diagnostic.message,
        error instanceof ConfigurationError || error instanceof ExtensionError ? error.message : undefined
      );
      assert(!JSON.stringify(entries).includes('disposable-secret'));
    });
  }
});
