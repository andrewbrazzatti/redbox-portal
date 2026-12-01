import { sourceDirectory } from '../../support/source-paths.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { mutationDeclarations } from '../../../src/http/routes.js';
import {
  apiRecordMutationController,
  recordMutationController,
} from '../../../src/records/http/mutationControllers.js';
import {
  apiAppConfigMutationController,
  appConfigMutationController,
} from '../../../src/configuration/http/mutationControllers.js';
import {
  apiTranslationMutationController,
  translationMutationController,
} from '../../../src/translations/http/mutationControllers.js';
import {
  apiDashboardMutationController,
  dashboardMutationController,
} from '../../../src/dashboards/http/mutationControllers.js';
import { apiNamedQueryMutationController } from '../../../src/queries/http/namedQueryWriteController.js';
import {
  apiReportMutationController,
  reportMutationController,
} from '../../../src/queries/http/reportWriteControllers.js';
import { actionController } from '../../../src/action-execution/http/controller.js';
import { apiRouteRegistrations, composeRoutes, coreRouteName } from '../../../src/http/fastify/routes.js';
import { coreRoutePrecedence } from '../../../src/http/fastify/precedence.js';
import { portalHttpPolicies } from '../../../src/application/portal/httpPolicies.js';
import { nativePolicyNames } from '../../../src/http/fastify/policies.js';

describe('FM-026 production mutation scope and bindings', () => {
  it('binds the 55 inventory declarations once, excludes other tasks, and preserves request metadata', async () => {
    const inventory = JSON.parse(
      readFileSync(
        path.resolve(
          sourceDirectory(import.meta.dirname),
          '../../../../../support/specs/fastify-migration/evidence/FM-002.inventory.json'
        ),
        'utf8'
      )
    );
    const rows = inventory.routes.filter(
      (row: { ownerTask: string; controller: string; action: string }) => row.ownerTask === 'FM-026'
    );
    assert.equal(rows.length, 55);
    assert.equal(mutationDeclarations.length, 55);
    const registrations = apiRouteRegistrations({
        declarations: mutationDeclarations,
        configuration: portalHttpPolicies(),
        provider: 'core',
      }),
      selected = new Set(registrations.map(item => item.declaration.name));
    const plan = await composeRoutes(registrations, {
      policyNames: nativePolicyNames,
      rootContext: '/portal',
      legacyOrder: true,
      precedence: coreRoutePrecedence.filter(item => selected.has(item.winner) && selected.has(item.over)),
    });
    const factories = [
      apiRecordMutationController,
      recordMutationController,
      apiAppConfigMutationController,
      appConfigMutationController,
      apiTranslationMutationController,
      translationMutationController,
      apiDashboardMutationController,
      dashboardMutationController,
      apiNamedQueryMutationController,
      apiReportMutationController,
      reportMutationController,
      actionController,
    ];
    assert.deepEqual([...selected].sort(), rows.map((row: { name: string }) => row.name).sort());
    for (const row of rows) {
      assert.equal(row.nativeBinding.count, 1);
      assert.equal(row.nativeBinding.migratedBy, row.action === 'updateMeta' ? 'FM-019' : 'FM-026');
      const binding = plan.routes.filter(item => item.declaration.name === row.name);
      assert.equal(binding.length, 1);
      const factory = factories.filter(
        item => item.name === row.controller && item.actions.some(action => action === row.action)
      );
      assert.equal(factory.length, 1, row.path);
      assert.equal(binding[0].declaration.action, row.action);
    }
    for (const route of mutationDeclarations) {
      const binding = plan.routes.find(item => item.declaration.name === coreRouteName(route.method, route.path))!;
      assert.strictEqual(binding.declaration.api, route);
    }
  });
});
