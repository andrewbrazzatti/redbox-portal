import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../../http/controllers.js';
import { readAction } from '../../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../../http/fastify/validation.js';
import { type SiemWritesInput, saveConfig, siemWriteFailure, testDestination } from './writeActions.js';
import { ApiSiemReadController, apiSiemReadController, type ApiSiemReadControllerInput } from './readController.js';

export type ApiSiemAdministrationControllerInput = SiemWritesInput & ApiSiemReadControllerInput;
export class ApiSiemAdministrationController extends ApiSiemReadController {
  constructor(protected override readonly input: ApiSiemAdministrationControllerInput) {
    super(input);
  }
  saveConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveConfig(this.input, facts, contract),
      (facts, error) => siemWriteFailure(this.input, facts, error),
      true
    );
  }
  testDestination(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => testDestination(this.input, facts, contract),
      (facts, error) => siemWriteFailure(this.input, facts, error, true),
      true
    );
  }
}
export const apiSiemAdministrationController = defineController({
  name: 'webservice/SiemController',
  actions: [...apiSiemReadController.actions, 'saveConfig', 'testDestination'],
  create: (input: ApiSiemAdministrationControllerInput) => new ApiSiemAdministrationController(input),
});
