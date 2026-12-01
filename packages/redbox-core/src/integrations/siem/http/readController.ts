import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../../http/controllers.js';
import { readAction } from '../../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from '../../../queries/http/readRequest.js';
import { getSiemConfig, getEvents, getDeliveryStatus } from './readActions.js';

export type ApiSiemReadControllerInput = Pick<QueryReadInput, 'siem' | 'siemConfig'>;
export class ApiSiemReadController {
  constructor(protected readonly input: ApiSiemReadControllerInput) {}
  async getConfig(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getSiemConfig(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getEvents(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getEvents(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getDeliveryStatus(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getDeliveryStatus(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const apiSiemReadController = defineController({
  name: 'webservice/SiemController',
  actions: ['getConfig', 'getEvents', 'getDeliveryStatus'],
  create: (input: ApiSiemReadControllerInput) => new ApiSiemReadController(input),
});
