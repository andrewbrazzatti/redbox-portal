import type { BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { PortalApplicationContext } from './application.js';
import type { RecordReadInput } from '../../records/http/readActions.js';
import type { QueryReadInput } from '../../queries/http/readRequest.js';
import { ContextVariables } from '../../forms/ContextVariables.js';
import { RecordAuditViews } from '../../queries/RecordAuditViews.js';
import { SiemReads } from '../../queries/SiemReads.js';
import { summarizeFigshareStatus } from '../../queries/FigshareStatus.js';
import { diffRecordValues } from '@researchdatabox/sails-ng-common';
import * as persistence from '../../persistence/runtime.js';
import type { DatastreamControllerInput } from '../../records/http/datastreamController.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { bindRecordAuditController, bindRecordReadControllers } from '../../records/http/bindings.js';
import { apiRecordSchemaReadController } from '../../recordSchema/http/controllers.js';
import { bindReportAndQueryReadControllers } from '../../queries/http/bindings.js';
import { apiHarvestRunReadController } from '../../records/http/harvestReadController.js';
import { apiSiemReadController } from '../../integrations/siem/http/readController.js';
import { apiSearchReadController } from '../../queries/http/searchReadController.js';
import { apiIntegrationAuditReadController } from '../../integrations/http/auditController.js';
import { portalHttpPlan } from './httpPlan.js';
import { portalReferenceHttpInputs } from './referenceHttpPlan.js';

/** Offline domain selection for the production Fastify host. Getters borrow only
 * initialized modules; no connection, controller or domain is acquired here. */
export function portalReadHttpInputs(portal: PortalApplicationContext) {
  const { data, config, log, owner } = portal,
    ref = data.reference;
  const records: RecordReadInput = {
    get schemas() {
      return ref.schema.get();
    },
    rootContext: config.server.rootContext,
    get storage() {
      return data.storage();
    },
    get audit() {
      return data.records.get();
    },
    get forms() {
      return ref.forms.get();
    },
    contextVariables: new ContextVariables(config.record.contextVariables, log),
    reusableFormDefinitions: config.reusableFormDefinitions,
    get recordTypes() {
      return ref.types.get();
    },
    get search() {
      return data.search.get();
    },
    returnFields: config.record.search.returnFields,
    maxRows: config.api.max_requests,
    maxSearchRows: config.record.search.maxRecordsPerPage,
    log,
    translate: (key, brand) => ref.translation.get().t(key, undefined, 'en', brand),
  };
  const queries: QueryReadInput = {
    get queries() {
      return ref.queries.get();
    },
    get reports() {
      return ref.reports.get();
    },
    get harvest() {
      return data.harvest.get();
    },
    get siem() {
      return new SiemReads(persistence.getSiemRepository(owner));
    },
    get audit() {
      return new RecordAuditViews({
        records: data.records.get(),
        forms: ref.forms.get(),
        integrations: portal.providers.audits.get(),
        compareRecords: diffRecordValues,
        canView: async (brand, user, record) =>
          data.records.get().hasViewAccess(brand, user, Array.isArray(user.roles) ? user.roles : [], record),
        configuration: name => ref.appConfigs.get().getAppConfigurationForBrand(name),
        figshareStatus: async (oid, record) =>
          summarizeFigshareStatus(oid, record, await persistence.getFigshareSyncRepository(owner).get(oid)),
      });
    },
    get search() {
      return data.search.get();
    },
    get recordTypes() {
      return ref.types.get();
    },
    returnFields: config.record.search.returnFields,
    siemConfig: async id => ref.appConfigs.get().getAppConfigByBrandAndKey(id, 'siem'),
  };
  const downloads = {
    get records() {
      return data.records.get();
    },
    get datastream() {
      return data.datastream.get();
    },
    log,
  };
  return { records, queries, downloads };
}

export function portalReadControllers(
  portal: PortalApplicationContext,
  selected: ReadonlySet<string>,
  uploads?: DatastreamControllerInput,
  browser?: BrowserPageBinding
) {
  const inputs = portalReadHttpInputs(portal);
  const { metadata } = portalHttpPlan(portal, {});
  const refs = portalReferenceHttpInputs(portal);
  const bindings = [
    ...bindRecordReadControllers({
      metadata,
      reads: inputs.records,
      downloads: inputs.downloads,
      reference: refs.metadata,
      form: refs.form,
      uploads,
      browser,
    }),
    bindControllerFactory(apiRecordSchemaReadController, inputs.records),
    ...bindReportAndQueryReadControllers(inputs.queries),
    bindControllerFactory(apiHarvestRunReadController, inputs.queries),
    bindControllerFactory(apiSiemReadController, inputs.queries),
    bindControllerFactory(apiSearchReadController, inputs.queries),
    bindControllerFactory(apiIntegrationAuditReadController, inputs.queries),
    bindRecordAuditController(inputs.queries, browser),
  ].filter(binding => selected.has(binding.factory.name));
  return { controllers: bindings.map(binding => binding.factory), bindings, downloads: inputs.downloads };
}
