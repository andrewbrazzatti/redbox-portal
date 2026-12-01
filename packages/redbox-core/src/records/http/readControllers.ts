import type { DatastreamReadInput } from './datastreamReads.js';
import { datastreamReadAction } from './datastreamBoundary.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import * as r from './readActions.js';
import { RecordController, type RecordControllerInput, recordController } from './metadataController.js';
import {
  RecordReferenceController,
  type RecordReferenceControllerInput,
  recordReferenceController,
} from './referenceController.js';

export type ApiRecordReadControllerInput = r.RecordReadInput &
  RecordControllerInput & { readonly downloads: DatastreamReadInput };
export class ApiRecordReadController extends RecordController {
  constructor(protected override readonly input: ApiRecordReadControllerInput) {
    super(input);
  }
  listDatastreams(request: FastifyRequest, reply: FastifyReply) {
    return datastreamReadAction(request, reply, this.input.downloads, 'listDatastreams', false);
  }
  getDataStream(request: FastifyRequest, reply: FastifyReply) {
    return datastreamReadAction(request, reply, this.input.downloads, 'getDataStream', false);
  }
  async listRecords(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.listRecords(this.input, facts, valid),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async listDeletedRecords(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.listDeletedRecords(this.input, facts, valid),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getRecordAudit(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getRecordAudit(this.input, facts, valid, false),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getDeletedRecord(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getDeletedRecord(this.input, facts, valid, false),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getObjectMeta(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getObjectMeta(this.input, facts, valid, false),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getPermissions(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getPermissions(this.input, facts, valid, false),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
}
export const apiRecordReadController = defineController({
  name: 'webservice/RecordController',
  actions: [
    ...recordController.actions,
    'listDatastreams',
    'getDataStream',
    'listRecords',
    'listDeletedRecords',
    'getRecordAudit',
    'getDeletedRecord',
    'getObjectMeta',
    'getPermissions',
  ],
  create: (input: ApiRecordReadControllerInput) => new ApiRecordReadController(input),
});

export type RecordReadControllerInput = r.RecordReadInput &
  RecordReferenceControllerInput & { readonly downloads: DatastreamReadInput };
export class RecordReadController extends RecordReferenceController {
  constructor(protected override readonly input: RecordReadControllerInput) {
    super(input);
  }
  protected attachmentNotFound(_request: FastifyRequest, _reply: FastifyReply): (() => Promise<unknown>) | undefined {
    return undefined;
  }
  doAttachment(request: FastifyRequest, reply: FastifyReply) {
    return datastreamReadAction(
      request,
      reply,
      this.input.downloads,
      'doAttachment',
      true,
      this.attachmentNotFound(request, reply)
    );
  }
  getAttachments(request: FastifyRequest, reply: FastifyReply) {
    return datastreamReadAction(request, reply, this.input.downloads, 'getAttachments', true);
  }
  getDataStream(request: FastifyRequest, reply: FastifyReply) {
    return datastreamReadAction(
      request,
      reply,
      this.input.downloads,
      'getDataStream',
      true,
      this.attachmentNotFound(request, reply)
    );
  }
  async getRecordList(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getRecordList(this.input, facts, valid),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getDeletedRecordList(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getDeletedRecordList(this.input, facts, valid),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getMeta(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getMeta(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getMetaDefault(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getMetaDefault(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getDeletedRecord(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getDeletedRecord(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getPermissions(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getPermissions(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async getRelatedRecords(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.getRelatedRecords(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async search(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.search(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
  async listWorkspaces(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.listWorkspaces(this.input, facts, valid, true),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
}
export const recordReadController = defineController({
  name: 'RecordController',
  actions: [
    ...recordReferenceController.actions,
    'doAttachment',
    'getAttachments',
    'getDataStream',
    'getRecordList',
    'getDeletedRecordList',
    'getMeta',
    'getMetaDefault',
    'getDeletedRecord',
    'getPermissions',
    'getRelatedRecords',
    'search',
    'listWorkspaces',
  ],
  create: (input: RecordReadControllerInput) => new RecordReadController(input),
});
