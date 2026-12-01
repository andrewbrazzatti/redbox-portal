import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import {
  RecordMutationController,
  ApiRecordMutationController,
  apiRecordMutationController,
  type ApiRecordMutationControllerInput,
  recordMutationController,
  type RecordMutationControllerInput,
} from './mutationControllers.js';
import {
  RecordBrowserController,
  recordMutationBrowserController,
  type RecordBrowserControllerInput,
} from './browserController.js';
import { DatastreamController, type DatastreamControllerInput } from './datastreamController.js';
import type { ResumableUploads } from './resumableUploads.js';
import { isResumableUpload, resumableUploadAction } from './resumableUploadBoundary.js';
export interface ResumableControllerInput {
  readonly resumable: Pick<ResumableUploads, 'handle'>;
  readonly rootContext: string;
}
export type RecordUploadControllerInput = RecordMutationControllerInput & ResumableControllerInput;
export class RecordUploadController extends RecordMutationController {
  constructor(private readonly uploadInput: RecordUploadControllerInput) {
    super(uploadInput);
  }
  override doAttachment(request: FastifyRequest, reply: FastifyReply) {
    return isResumableUpload(request)
      ? resumableUploadAction(request, reply, this.uploadInput)
      : super.doAttachment(request, reply);
  }
}
export const recordUploadController = defineController({
  name: recordMutationController.name,
  requires: ['portal-raw-http'],
  actions: recordMutationController.actions,
  create: (input: RecordUploadControllerInput) => new RecordUploadController(input),
});
export type RecordUploadBrowserControllerInput = RecordBrowserControllerInput & ResumableControllerInput;
export class RecordUploadBrowserController extends RecordBrowserController {
  constructor(private readonly uploadInput: RecordUploadBrowserControllerInput) {
    super(uploadInput);
  }
  override doAttachment(request: FastifyRequest, reply: FastifyReply) {
    return isResumableUpload(request)
      ? resumableUploadAction(request, reply, this.uploadInput)
      : super.doAttachment(request, reply);
  }
}
export const recordUploadBrowserController = defineController({
  name: recordMutationBrowserController.name,
  requires: ['portal-raw-http', 'portal-pages'],
  actions: recordMutationBrowserController.actions,
  create: (input: RecordUploadBrowserControllerInput) => new RecordUploadBrowserController(input),
});

export type MutationUploadInput = ApiRecordMutationControllerInput & DatastreamControllerInput;
export class MutationUploadController extends ApiRecordMutationController {
  private readonly uploads: DatastreamController;
  constructor(input: MutationUploadInput) {
    super(input);
    this.uploads = new DatastreamController(input);
  }
  addDataStreams(request: FastifyRequest, reply: FastifyReply) {
    return this.uploads.addDataStreams(request, reply);
  }
}
export const mutationUploadController = defineController({
  name: apiRecordMutationController.name,
  requires: ['portal-raw-http'],
  actions: [...apiRecordMutationController.actions, 'addDataStreams'],
  create: (input: MutationUploadInput) => new MutationUploadController(input),
});
