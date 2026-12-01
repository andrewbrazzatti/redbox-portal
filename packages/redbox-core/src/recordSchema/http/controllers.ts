import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import { requestPathname } from '../../http/fastify/router.js';
import * as s from './readActions.js';

export type ApiRecordSchemaReadControllerInput = s.RecordSchemaReadInput;
export class ApiRecordSchemaReadController {
  constructor(protected readonly input: ApiRecordSchemaReadControllerInput) {}
  async create(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, _valid) =>
        s.create(
          this.input,
          { ...facts, path: requestPathname(request.raw.url ?? request.url)! },
          resolvedRequestContract(request)
        ),
      undefined,
      true
    );
  }
  async update(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, _valid) =>
        s.update(
          this.input,
          { ...facts, path: requestPathname(request.raw.url ?? request.url)! },
          resolvedRequestContract(request)
        ),
      undefined,
      true
    );
  }
  async immutable(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, _valid) =>
        s.immutable(
          this.input,
          { ...facts, path: requestPathname(request.raw.url ?? request.url)! },
          resolvedRequestContract(request)
        ),
      undefined,
      true
    );
  }
}
export const apiRecordSchemaReadController = defineController({
  name: 'webservice/RecordSchemaController',
  actions: ['create', 'update', 'immutable'],
  create: (input: ApiRecordSchemaReadControllerInput) => new ApiRecordSchemaReadController(input),
});
