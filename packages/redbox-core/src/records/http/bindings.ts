import type { FastifyRequest, FastifyReply } from 'fastify';
import { combineHttpInputs } from '../../http/bindingInputs.js';
import { defineController, bindControllerFactory } from '../../http/controllers.js';
import { combineBrowserInput, type BrowserPageBinding } from '../../pages/http/browserBinding.js';
import type { FormDeliveryInput } from '../../forms/http/deliveryActions.js';
import type { RecordReadInput } from './readActions.js';
import type { MetadataReadInput } from './referenceInput.js';
import { recordReferenceController, type RecordReferenceControllerInput } from './referenceController.js';
import { recordController, type RecordControllerInput } from './metadataController.js';
import type { DatastreamReadInput } from './datastreamReads.js';
import { DatastreamController, datastreamController, type DatastreamControllerInput } from './datastreamController.js';
import {
  type ApiRecordReadControllerInput,
  ApiRecordReadController,
  apiRecordReadController,
  recordReadController,
} from './readControllers.js';
import { apiExportReadController, exportReadController } from './exportControllers.js';
import { exportReadBrowserController } from './exportBrowserController.js';
import { recordAuditReadController, type RecordAuditReadControllerInput } from './auditReadController.js';
import { recordAuditReadBrowserController } from './auditBrowserController.js';
import { apiRecordMutationController, recordMutationController } from './mutationControllers.js';
import { recordMutationBrowserController } from './browserController.js';
import type { RecordMutationInput } from './mutationActions.js';
import type { HarvestMutationInput } from './harvestWriteActions.js';
import {
  recordUploadController,
  mutationUploadController,
  recordUploadBrowserController,
  type ResumableControllerInput,
} from './uploadControllers.js';

type ReadUploadInput = ApiRecordReadControllerInput & DatastreamControllerInput;
class ReadUploadController extends ApiRecordReadController {
  private readonly uploads: DatastreamController;
  constructor(input: ReadUploadInput) {
    super(input);
    this.uploads = new DatastreamController(input);
  }
  addDataStreams(request: FastifyRequest, reply: FastifyReply) {
    return this.uploads.addDataStreams(request, reply);
  }
}
const readUploadController = defineController({
  name: apiRecordReadController.name,
  requires: ['portal-raw-http'],
  actions: [...apiRecordReadController.actions, 'addDataStreams'],
  create: (input: ReadUploadInput) => new ReadUploadController(input),
});

export function bindRecordMetadataController(metadata: RecordControllerInput, uploads?: DatastreamControllerInput) {
  return uploads
    ? bindControllerFactory(datastreamController, uploads)
    : bindControllerFactory(recordController, metadata);
}

function recordReferenceInput(metadata: MetadataReadInput, form: FormDeliveryInput): RecordReferenceControllerInput {
  return {
    get recordTypes() {
      return metadata.recordTypes;
    },
    get workflowSteps() {
      return metadata.workflowSteps;
    },
    get dashboardTypes() {
      return metadata.dashboardTypes;
    },
    get dashboardConfig() {
      return metadata.dashboardConfig;
    },
    contextVariables: form.contextVariables,
    delivery: form.delivery,
  };
}

export function bindRecordReferenceController(metadata: MetadataReadInput, form: FormDeliveryInput) {
  return bindControllerFactory(recordReferenceController, recordReferenceInput(metadata, form));
}

interface RecordReadBindingInputs {
  readonly metadata: RecordControllerInput;
  readonly reads: RecordReadInput;
  readonly downloads: DatastreamReadInput;
  readonly reference: MetadataReadInput;
  readonly form: FormDeliveryInput;
  readonly uploads?: DatastreamControllerInput;
  readonly browser?: BrowserPageBinding;
}

export function bindRecordReadControllers({
  metadata,
  reads,
  downloads,
  reference,
  form,
  uploads,
  browser,
}: RecordReadBindingInputs) {
  const api = combineHttpInputs(combineHttpInputs(metadata, { downloads }), reads);
  const browserRecord = combineHttpInputs(
    combineHttpInputs(reads, { downloads }),
    recordReferenceInput(reference, form)
  );
  return [
    uploads
      ? bindControllerFactory(readUploadController, combineHttpInputs(api, uploads))
      : bindControllerFactory(apiRecordReadController, api),
    bindControllerFactory(recordReadController, browserRecord),
    bindControllerFactory(apiExportReadController, reads),
    browser
      ? bindControllerFactory(exportReadBrowserController, combineBrowserInput(reads, browser))
      : bindControllerFactory(exportReadController, reads),
  ];
}

export function bindRecordAuditController(input: RecordAuditReadControllerInput, browser?: BrowserPageBinding) {
  return browser
    ? bindControllerFactory(recordAuditReadBrowserController, combineBrowserInput(input, browser))
    : bindControllerFactory(recordAuditReadController, input);
}

export function bindRecordMutationControllers({
  metadata,
  reads,
  records,
  harvest,
  downloads,
  reference,
  form,
  uploads,
  browser,
  resumable,
}: RecordReadBindingInputs & {
  readonly records: RecordMutationInput;
  readonly harvest: HarvestMutationInput;
  readonly resumable?: ResumableControllerInput;
}) {
  const combine = combineHttpInputs;
  const browserRecords = combine(
    combine(records, { downloads }),
    combine(reads, recordReferenceInput(reference, form))
  );
  const apiRecords = combine(combine(combine(combine(metadata, reads), records), harvest), { downloads });
  return [
    uploads
      ? bindControllerFactory(mutationUploadController, combine(apiRecords, uploads))
      : bindControllerFactory(apiRecordMutationController, apiRecords),
    resumable
      ? browser
        ? bindControllerFactory(
            recordUploadBrowserController,
            combine(combineBrowserInput(browserRecords, browser), resumable)
          )
        : bindControllerFactory(recordUploadController, combine(browserRecords, resumable))
      : browser
        ? bindControllerFactory(recordMutationBrowserController, combineBrowserInput(browserRecords, browser))
        : bindControllerFactory(recordMutationController, browserRecords),
  ];
}
