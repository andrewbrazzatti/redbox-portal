import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import * as a from './actions.js';

export type ActionControllerInput = a.ConfiguredActionInput;
export class ActionController {
  constructor(protected readonly input: ActionControllerInput) {}
  callService(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => a.callService(this.input, facts),
      facts => a.configuredActionFailure(this.input, facts),
      true
    );
  }
}
export const actionController = defineController({
  name: 'ActionController',
  actions: ['callService'],
  create: (input: ActionControllerInput) => new ActionController(input),
});
