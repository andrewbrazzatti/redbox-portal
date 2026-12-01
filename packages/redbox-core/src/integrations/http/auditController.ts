import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from '../../queries/http/readRequest.js';
import { getAuditLog } from './auditActions.js';

export type ApiIntegrationAuditReadControllerInput = Pick<QueryReadInput, 'audit'>;
export class ApiIntegrationAuditReadController {
  constructor(protected readonly input: ApiIntegrationAuditReadControllerInput) {}
  async getAuditLog(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getAuditLog(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const apiIntegrationAuditReadController = defineController({
  name: 'webservice/IntegrationAuditController',
  actions: ['getAuditLog'],
  create: (input: ApiIntegrationAuditReadControllerInput) => new ApiIntegrationAuditReadController(input),
});
