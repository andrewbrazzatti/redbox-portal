import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from '../../queries/http/readRequest.js';
import { listRuns, getRun, listRunEvents } from './harvestReadActions.js';

export type ApiHarvestRunReadControllerInput = Pick<QueryReadInput, 'harvest'>;
export class ApiHarvestRunReadController {
  constructor(protected readonly input: ApiHarvestRunReadControllerInput) {}
  async listRuns(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => listRuns(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getRun(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getRun(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async listRunEvents(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => listRunEvents(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const apiHarvestRunReadController = defineController({
  name: 'webservice/HarvestRunController',
  actions: ['listRuns', 'getRun', 'listRunEvents'],
  create: (input: ApiHarvestRunReadControllerInput) => new ApiHarvestRunReadController(input),
});
