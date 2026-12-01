import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import type { ConfigurationReadInput } from '../../configuration/http/readInput.js';
import { listForms, getForm } from './readActions.js';

export interface FormManagementControllerInput extends Pick<ConfigurationReadInput, 'forms' | 'loadRecord'> {}
export class FormManagementController {
  constructor(protected readonly input: FormManagementControllerInput) {}
  async listForms(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, valid) => listForms(this.input, facts, valid));
  }
  async getForm(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, valid) => getForm(this.input, facts, valid));
  }
}
export const formManagementController = defineController({
  name: 'webservice/FormManagementController',
  actions: ['listForms', 'getForm'],
  create: (input: FormManagementControllerInput) => new FormManagementController(input),
});
