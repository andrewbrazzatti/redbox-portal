import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import type { ConfigurationReadInput } from './readInput.js';
import { getAppConfig, getAppConfigForm } from './readActions.js';

export interface AppConfigControllerInput extends Pick<ConfigurationReadInput, 'appConfigs'> {}
export class AppConfigController {
  constructor(protected readonly input: AppConfigControllerInput) {}
  async getAppConfig(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, valid) => getAppConfig(this.input, facts, valid));
  }
}
export const appConfigController = defineController({
  name: 'webservice/AppConfigController',
  actions: ['getAppConfig'],
  create: (input: AppConfigControllerInput) => new AppConfigController(input),
});

export interface AppConfigFormControllerInput extends Pick<ConfigurationReadInput, 'appConfigs'> {}
export class AppConfigFormController {
  constructor(protected readonly input: AppConfigFormControllerInput) {}
  async getAppConfigForm(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getAppConfigForm(this.input, facts));
  }
}
export const appConfigFormController = defineController({
  name: 'AppConfigController',
  actions: ['getAppConfigForm'],
  create: (input: AppConfigFormControllerInput) => new AppConfigFormController(input),
});
