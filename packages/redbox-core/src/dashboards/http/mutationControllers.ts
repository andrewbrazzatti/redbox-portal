import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import {
  type ConfigurationWriteInput,
  configurationWriteFailure,
  retiredOperation,
} from '../../http/actions/configurationWriteRequest.js';
import { saveWorkflowTarget, saveViewTarget, validateSettings, previewCopy, applyCopy } from './writeActions.js';
import {
  type DashboardConfigControllerInput,
  DashboardConfigController,
  dashboardConfigController,
  browserDashboardConfigController,
} from './readControllers.js';

export type ApiDashboardMutationControllerInput = Pick<ConfigurationWriteInput, 'dashboardConfig'> &
  DashboardConfigControllerInput;
export class ApiDashboardMutationController extends DashboardConfigController {
  constructor(protected override readonly input: ApiDashboardMutationControllerInput) {
    super(input);
  }
  saveWorkflowTarget(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveWorkflowTarget(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, false, 'saveWorkflowTarget', false),
      true
    );
  }
  saveViewTarget(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveViewTarget(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, false, 'saveViewTarget', false),
      true
    );
  }
  validateSettings(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => validateSettings(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, false, 'validateSettings', false),
      true
    );
  }
  previewCopy(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => previewCopy(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, false, 'previewCopy', false),
      true
    );
  }
  applyCopy(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => applyCopy(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, false, 'applyCopy', false),
      true
    );
  }
  override retiredOperation(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      () => Promise.resolve(retiredOperation()),
      (facts, error) => configurationWriteFailure(facts, error, true, false, 'retiredOperation', false),
      true
    );
  }
}
export const apiDashboardMutationController = defineController({
  name: 'webservice/DashboardConfigController',
  actions: [
    ...dashboardConfigController.actions,
    'saveWorkflowTarget',
    'saveViewTarget',
    'validateSettings',
    'previewCopy',
    'applyCopy',
  ],
  create: (input: ApiDashboardMutationControllerInput) => new ApiDashboardMutationController(input),
});

export type DashboardMutationControllerInput = Pick<ConfigurationWriteInput, 'dashboardConfig'> &
  DashboardConfigControllerInput;
export class DashboardMutationController extends DashboardConfigController {
  constructor(protected override readonly input: DashboardMutationControllerInput) {
    super(input);
  }
  saveWorkflowTarget(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveWorkflowTarget(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, true, 'saveWorkflowTarget', false),
      true
    );
  }
  saveViewTarget(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => saveViewTarget(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, true, 'saveViewTarget', false),
      true
    );
  }
  validateSettings(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => validateSettings(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, true, 'validateSettings', false),
      true
    );
  }
  previewCopy(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => previewCopy(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, true, 'previewCopy', false),
      true
    );
  }
  applyCopy(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => applyCopy(this.input, facts, contract),
      (facts, error) => configurationWriteFailure(facts, error, true, true, 'applyCopy', false),
      true
    );
  }
}
export const dashboardMutationController = defineController({
  name: 'DashboardConfigController',
  actions: [
    ...browserDashboardConfigController.actions,
    'saveWorkflowTarget',
    'saveViewTarget',
    'validateSettings',
    'previewCopy',
    'applyCopy',
  ],
  create: (input: DashboardMutationControllerInput) => new DashboardMutationController(input),
});
