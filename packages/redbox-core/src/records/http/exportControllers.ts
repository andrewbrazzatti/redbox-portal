import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import * as r from './readActions.js';

export type ApiExportReadControllerInput = r.RecordReadInput;
export class ApiExportReadController {
  constructor(protected readonly input: ApiExportReadControllerInput) {}
  async downloadRecs(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.downloadRecs(this.input, facts, valid, false),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
}
export const apiExportReadController = defineController({
  name: 'webservice/ExportController',
  actions: ['downloadRecs'],
  create: (input: ApiExportReadControllerInput) => new ApiExportReadController(input),
});

export type ExportReadControllerInput = r.RecordReadInput;
export class ExportReadController {
  constructor(protected readonly input: ExportReadControllerInput) {}
  async downloadRecs(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => r.downloadRecs(this.input, facts, valid, false),
      (facts, error) => r.recordReadFailure(this.input, facts, error),
      false
    );
  }
}
export const exportReadController = defineController({
  name: 'ExportController',
  actions: ['downloadRecs'],
  create: (input: ExportReadControllerInput) => new ExportReadController(input),
});
