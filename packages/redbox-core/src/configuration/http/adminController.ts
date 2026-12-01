import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import {
  type AdminOperationsInput,
  getAppConfig,
  adminOperationFailure,
  refreshCachedResources,
  setAppConfig,
} from './adminActions.js';

export type ApiAdminOperationsControllerInput = AdminOperationsInput;
export class ApiAdminOperationsController {
  constructor(protected readonly input: ApiAdminOperationsControllerInput) {}
  getAppConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => getAppConfig(this.input, facts, contract),
      (facts, error) => adminOperationFailure(this.input, facts, error),
      true
    );
  }
  refreshCachedResources(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => refreshCachedResources(this.input, facts, contract),
      (facts, error) => adminOperationFailure(this.input, facts, error),
      true
    );
  }
  setAppConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => setAppConfig(this.input, facts, contract),
      (facts, error) => adminOperationFailure(this.input, facts, error),
      true
    );
  }
}
export const apiAdminOperationsController = defineController({
  name: 'webservice/AdminController',
  actions: ['getAppConfig', 'refreshCachedResources', 'setAppConfig'],
  create: (input: ApiAdminOperationsControllerInput) => new ApiAdminOperationsController(input),
});
