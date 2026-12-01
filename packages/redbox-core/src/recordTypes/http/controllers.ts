import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import type { RecordTypeReadInput } from './recordTypeReads.js';
import { handleGetRecordType, handleListRecordTypes } from './routePlugin.js';

/** @deprecated Compatibility input for the legacy RecordTypes controller. */
export interface RecordTypeControllerInput extends RecordTypeReadInput {}
/** @deprecated Compatibility adapter for existing API2 extensions. Core dispatch uses the RecordTypes route plugin. */
export class RecordTypeController {
  constructor(protected readonly input: RecordTypeControllerInput) {}
  async getRecordType(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return handleGetRecordType(this.input, request, reply);
  }
  async listRecordTypes(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return handleListRecordTypes(this.input, request, reply);
  }
}
/** @deprecated Compatibility factory for existing API2 extensions. */
export const recordTypeController = defineController({
  name: 'webservice/RecordTypeController',
  actions: ['getRecordType', 'listRecordTypes'],
  create: (input: RecordTypeControllerInput) => new RecordTypeController(input),
});
