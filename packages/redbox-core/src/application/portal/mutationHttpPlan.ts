import type { ResumableControllerInput } from '../../records/http/uploadControllers.js';
import type { BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { PortalApplicationContext } from './application.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { bindRecordMutationControllers } from '../../records/http/bindings.js';
import { bindAppConfigMutationControllers } from '../../configuration/http/bindings.js';
import { bindTranslationMutationControllers } from '../../translations/http/bindings.js';
import { bindDashboardMutationControllers } from '../../dashboards/http/bindings.js';
import { bindReportAndQueryMutationControllers } from '../../queries/http/bindings.js';
import { actionController } from '../../action-execution/http/controller.js';
import { portalReadHttpInputs } from './readHttpPlan.js';
import { portalReferenceHttpInputs } from './referenceHttpPlan.js';
import { portalHttpPlan } from './httpPlan.js';
import type { ConfiguredAction } from '../../action-execution/http/actions.js';
import type { DatastreamControllerInput } from '../../records/http/datastreamController.js';

/** Offline selections borrow initialized production owners at request time. */
export function portalMutationHttpInputs(
  portal: PortalApplicationContext,
  actions: Readonly<Record<string, ConfiguredAction>>
) {
  const { data, config, log } = portal,
    ref = data.reference;
  const audit = (actor: { id: string; username: string }, action: string, context: { brandId: string }) =>
    data.users.get().addUserAuditEvent({ ...actor }, action, context);
  const reads = portalReadHttpInputs(portal);
  return {
    records: {
      get records() {
        return data.records.get();
      },
      get recordTypes() {
        return ref.types.get();
      },
      get workflows() {
        return ref.workflows.get();
      },
      get forms() {
        return ref.forms.get();
      },
      contextVariables: reads.records.contextVariables,
      reusableFormDefinitions: config.reusableFormDefinitions,
      returnMetadataOnSave: config.record.form?.returnMetadataOnSave,
      schemaEnabled: config.recordSchema.enabled,
      rootContext: config.server.rootContext,
      publicUrl: config.server.publicUrl,
      log,
    },
    harvest: {
      get harvest() {
        return data.harvest.get();
      },
      get recordTypes() {
        return ref.types.get();
      },
      log,
    },
    configuration: {
      get appConfigs() {
        return ref.appConfigs.get();
      },
      get translations() {
        return ref.entries.get();
      },
      get dashboardConfig() {
        return ref.dashboardConfig.get();
      },
      reloadTranslations: (id: string) => ref.translation.get().reloadResources(id),
    },
    queries: {
      get queries() {
        return ref.queries.get();
      },
      get reports() {
        return ref.reports.get();
      },
      audit,
      log,
    },
    actions: { actions, audit, log },
  };
}
export function portalMutationControllers(
  portal: PortalApplicationContext,
  selected: ReadonlySet<string>,
  actions: Readonly<Record<string, ConfiguredAction>>,
  uploads?: DatastreamControllerInput,
  browser?: BrowserPageBinding,
  resumable?: ResumableControllerInput
) {
  const input = portalMutationHttpInputs(portal, actions),
    reads = portalReadHttpInputs(portal),
    refs = portalReferenceHttpInputs(portal),
    metadata = portalHttpPlan(portal, {}).metadata;

  const bindings = [
    ...bindRecordMutationControllers({
      metadata,
      reads: reads.records,
      records: input.records,
      harvest: input.harvest,
      downloads: reads.downloads,
      reference: refs.metadata,
      form: refs.form,
      uploads,
      browser,
      resumable,
    }),
    ...bindAppConfigMutationControllers(refs.configuration, input.configuration, browser),
    ...bindTranslationMutationControllers(refs.configuration, refs.metadata, input.configuration),
    ...bindDashboardMutationControllers(refs.metadata, input.configuration, browser),
    ...bindReportAndQueryMutationControllers(reads.queries, input.queries, browser),
    bindControllerFactory(actionController, input.actions),
  ].filter(binding => selected.has(binding.factory.name));
  return { controllers: bindings.map(binding => binding.factory), bindings };
}
