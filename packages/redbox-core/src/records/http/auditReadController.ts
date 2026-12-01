import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from '../../queries/http/readRequest.js';
import {
  getAuditData,
  getPermissionsData,
  getIntegrationAuditData,
  getIntegrationStatusData,
} from './auditReadActions.js';

export type RecordAuditReadControllerInput = Pick<QueryReadInput, 'audit'>;
export class RecordAuditReadController {
  constructor(protected readonly input: RecordAuditReadControllerInput) {}
  async getAuditData(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getAuditData(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getPermissionsData(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getPermissionsData(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getIntegrationAuditData(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getIntegrationAuditData(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getIntegrationStatusData(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getIntegrationStatusData(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const recordAuditReadController = defineController({
  name: 'RecordAuditController',
  actions: ['getAuditData', 'getPermissionsData', 'getIntegrationAuditData', 'getIntegrationStatusData'],
  create: (input: RecordAuditReadControllerInput) => new RecordAuditReadController(input),
});
