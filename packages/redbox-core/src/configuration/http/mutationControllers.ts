import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import {
  type ConfigurationWriteInput,
  configurationWriteFailure,
} from '../../http/actions/configurationWriteRequest.js';
import { saveAppConfig, resetAppConfig } from './writeActions.js';
import {
  type AppConfigControllerInput,
  AppConfigController,
  appConfigController,
  type AppConfigFormControllerInput,
  AppConfigFormController,
  appConfigFormController,
} from './readControllers.js';

export type ApiAppConfigMutationControllerInput = Pick<ConfigurationWriteInput, 'appConfigs'> &
  AppConfigControllerInput;
export class ApiAppConfigMutationController extends AppConfigController {
  constructor(protected override readonly input: ApiAppConfigMutationControllerInput) {
    super(input);
  }
  saveAppConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveAppConfig(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, false, false, 'saveAppConfig', false),
      true
    );
  }
  resetAppConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => resetAppConfig(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, false, false, 'resetAppConfig', false),
      true
    );
  }
}
export const apiAppConfigMutationController = defineController({
  name: 'webservice/AppConfigController',
  actions: [...appConfigController.actions, 'saveAppConfig', 'resetAppConfig'],
  create: (input: ApiAppConfigMutationControllerInput) => new ApiAppConfigMutationController(input),
});

export type AppConfigMutationControllerInput = Pick<ConfigurationWriteInput, 'appConfigs'> &
  AppConfigFormControllerInput;
export class AppConfigMutationController extends AppConfigFormController {
  constructor(protected override readonly input: AppConfigMutationControllerInput) {
    super(input);
  }
  saveAppConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveAppConfig(this.input, facts, contract, true),
      (facts, error) => configurationWriteFailure(facts, error, false, true, 'saveAppConfig', false),
      true
    );
  }
}
export const appConfigMutationController = defineController({
  name: 'AppConfigController',
  actions: [...appConfigFormController.actions, 'saveAppConfig'],
  create: (input: AppConfigMutationControllerInput) => new AppConfigMutationController(input),
});
