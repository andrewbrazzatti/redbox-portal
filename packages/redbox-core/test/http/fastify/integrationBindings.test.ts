import { sourceDirectory } from '../../support/source-paths.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { integrationDeclarations } from '../../../src/http/routes.js';
import { apiVocabularyController, vocabularyController } from '../../../src/vocabulary/http/controllers.js';
import {
  apiFigshareCrosswalkController,
  apiFigshareVocabularyController,
} from '../../../src/integrations/figshare/http/controllers.js';
import { apiSearchController } from '../../../src/queries/http/searchIndexController.js';
import { emailController } from '../../../src/integrations/http/notificationController.js';
import { formVocabularyController } from '../../../src/forms/http/vocabularyController.js';
import { userController } from '../../../src/identity/http/userController.js';
import {
  apiBrandingController,
  brandingAppController,
  brandingController,
} from '../../../src/branding/http/controllers.js';
import { apiRouteRegistrations, composeRoutes } from '../../../src/http/fastify/routes.js';
import { coreRoutePrecedence } from '../../../src/http/fastify/precedence.js';
import { portalHttpPolicies } from '../../../src/application/portal/httpPolicies.js';
import { nativePolicyNames } from '../../../src/http/fastify/policies.js';
describe('FM-027 declaration-derived production integration bindings', () => {
  it('binds all 70 assigned declarations once and retains complete API inventory closure after FM-034', async () => {
    const inventory = JSON.parse(
      readFileSync(
        path.resolve(
          sourceDirectory(import.meta.dirname),
          '../../../../../support/specs/fastify-migration/evidence/FM-002.inventory.json'
        ),
        'utf8'
      )
    );
    const rows = inventory.routes.filter((r: { ownerTask: string }) => r.ownerTask === 'FM-027');
    assert.equal(rows.length, 70);
    assert.equal(integrationDeclarations.length, 70);
    const registrations = apiRouteRegistrations({
        declarations: integrationDeclarations,
        configuration: portalHttpPolicies(),
        provider: 'core',
      }),
      names = new Set(registrations.map(r => r.declaration.name));
    const plan = await composeRoutes(registrations, {
      policyNames: nativePolicyNames,
      rootContext: '/portal',
      legacyOrder: true,
      precedence: coreRoutePrecedence.filter(r => names.has(r.winner) && names.has(r.over)),
    });
    const factories = [
      apiVocabularyController,
      vocabularyController,
      apiFigshareCrosswalkController,
      apiFigshareVocabularyController,
      apiSearchController,
      emailController,
      formVocabularyController,
      userController,
      apiBrandingController,
      brandingAppController,
      brandingController,
    ];
    assert.deepEqual([...names].sort(), rows.map((r: { name: string }) => r.name).sort());
    for (const row of rows) {
      assert.equal(row.nativeBinding.count, 1);
      assert.equal(plan.routes.filter(r => r.declaration.name === row.name).length, 1);
      assert.equal(factories.filter(f => f.name === row.controller && f.actions.some(a => a === row.action)).length, 1);
    }
    const remaining = inventory.routes.filter(
      (r: { kind: string; nativeBinding?: object }) => r.kind === 'api' && !r.nativeBinding
    );
    assert.equal(remaining.length, 0);
  });
});
