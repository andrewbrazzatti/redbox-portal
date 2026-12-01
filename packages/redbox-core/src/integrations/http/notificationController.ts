import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import { type IntegrationOperationsInput, integrationOperationFailure } from '../../http/actions/integrationRequest.js';
import { sendNotification } from './notificationActions.js';

export type EmailControllerInput = IntegrationOperationsInput;
export class EmailController {
  constructor(protected readonly input: EmailControllerInput) {}
  sendNotification(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => sendNotification(this.input, facts, contract),
      facts => integrationOperationFailure(this.input, facts),
      true
    );
  }
}
export const emailController = defineController({
  name: 'EmailController',
  actions: ['sendNotification'],
  create: (input: EmailControllerInput) => new EmailController(input),
});
