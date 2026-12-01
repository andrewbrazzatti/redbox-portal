import type { PortalApplicationContext } from './application.js';
import { recordTypeRoutePlugin } from '../../recordTypes/http/routePlugin.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { bindDashboardReadControllers } from '../../dashboards/http/bindings.js';
import { bindAppConfigReadControllers } from '../../configuration/http/bindings.js';
import { translationController, browserTranslationController } from '../../translations/http/readControllers.js';
import { formManagementController } from '../../forms/http/controllers.js';
import { workspaceTypesController } from '../../workspaces/http/controllers.js';
import { bindRecordReferenceController } from '../../records/http/bindings.js';
import type { ConfigurationReadInput } from '../../configuration/http/readInput.js';
import type { MetadataReadInput } from '../../records/http/referenceInput.js';
import type { RecordTypeReadInput } from '../../recordTypes/http/recordTypeReads.js';
import type { FormDeliveryInput } from '../../forms/http/deliveryActions.js';
import { ContextVariables } from '../../forms/ContextVariables.js';
import { Services as Prehydrate } from '../../forms/FormPayloadPrehydrate.js';

/** Shared production selection for the two adapters. All domain getters borrow
 * initialized application modules; offline planning acquires no resources. */
export function portalReferenceHttpInputs(portal: PortalApplicationContext) {
  const { data, config, log } = portal;
  const ref = data.reference;
  const recordTypes: RecordTypeReadInput = {
    get recordTypes() {
      return ref.types.get();
    },
    recordSchema: config.recordSchema,
    rootContext: config.server.rootContext,
  };
  const metadata: MetadataReadInput = {
    get recordTypes() {
      return ref.types.get();
    },
    get workflowSteps() {
      return ref.workflows.get();
    },
    get workspaceTypes() {
      return ref.workspaceTypes.get();
    },
    get dashboardTypes() {
      return ref.dashboards.get();
    },
    get dashboardConfig() {
      return ref.dashboardConfig.get();
    },
    get translations() {
      return ref.entries.get();
    },
  };
  const configuration: ConfigurationReadInput = {
    get appConfigs() {
      return ref.appConfigs.get();
    },
    get translations() {
      return ref.entries.get();
    },
    get forms() {
      return ref.forms.get();
    },
    loadRecord: oid => data.records.get().getMeta(oid),
  };
  const form: FormDeliveryInput = {
    contextVariables: new ContextVariables(config.record.contextVariables, log),
    delivery: {
      get forms() {
        return ref.forms.get();
      },
      get recordTypes() {
        return ref.types.get();
      },
      get workflowSteps() {
        return ref.workflows.get();
      },
      get prehydrate() {
        return new Prehydrate.FormPayloadPrehydrateService({
          config: { form: config.form },
          vocabulary: ref.vocabulary.get(),
          log,
        });
      },
      loadRecord: oid => data.records.get().getMeta(oid),
      canView: async (brand, user, record) =>
        !!user &&
        data.records.get().hasViewAccess(
          brand,
          user,
          user.roles.map(role => ({ ...role })),
          record
        ),
      canEdit: async (brand, user, record) =>
        !!user &&
        data.records.get().hasEditAccess(
          brand,
          user,
          user.roles.map(role => ({ ...role })),
          record
        ),
      fingerprint: (...args) => data.records.get().getRecordFormFingerprint(...args),
      reusableFormDefinitions: config.reusableFormDefinitions,
    },
  };
  return { recordTypes, metadata, configuration, form };
}

export function portalReferenceControllers(portal: PortalApplicationContext, selected: ReadonlySet<string>) {
  const inputs = portalReferenceHttpInputs(portal);

  const bindings = [
    bindControllerFactory(recordTypeRoutePlugin.controller, inputs.recordTypes),
    ...bindAppConfigReadControllers(inputs.configuration),
    bindControllerFactory(translationController, {
      get translations() {
        return inputs.configuration.translations;
      },
    }),
    bindControllerFactory(formManagementController, {
      get forms() {
        return inputs.configuration.forms;
      },
      loadRecord: inputs.configuration.loadRecord,
    }),
    bindControllerFactory(workspaceTypesController, {
      get workspaceTypes() {
        return inputs.metadata.workspaceTypes;
      },
    }),
    bindControllerFactory(browserTranslationController, {
      get translations() {
        return inputs.metadata.translations;
      },
    }),
    ...bindDashboardReadControllers(inputs.metadata),
    bindRecordReferenceController(inputs.metadata, inputs.form),
  ].filter(binding => selected.has(binding.factory.name));
  return { controllers: bindings.map(binding => binding.factory), bindings, recordTypes: inputs.recordTypes };
}
