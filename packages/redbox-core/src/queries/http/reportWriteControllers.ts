import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import * as q from './writeActions.js';
import {
  type ApiReportReadControllerInput,
  ApiReportReadController,
  apiReportReadController,
  type ReportReadControllerInput,
  ReportReadController,
  reportReadController,
} from './reportReadControllers.js';

export type ApiReportMutationControllerInput = q.QueryWriteInput & ApiReportReadControllerInput;
export class ApiReportMutationController extends ApiReportReadController {
  constructor(protected override readonly input: ApiReportMutationControllerInput) {
    super(input);
  }
  createConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.createConfig(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, false),
      true
    );
  }
  updateConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.updateConfig(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, false),
      true
    );
  }
  deleteConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.deleteConfig(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, false),
      true
    );
  }
}
export const apiReportMutationController = defineController({
  name: 'webservice/ReportController',
  actions: [...apiReportReadController.actions, 'createConfig', 'updateConfig', 'deleteConfig'],
  create: (input: ApiReportMutationControllerInput) => new ApiReportMutationController(input),
});

export type ReportMutationControllerInput = q.QueryWriteInput & ReportReadControllerInput;
export class ReportMutationController extends ReportReadController {
  constructor(protected override readonly input: ReportMutationControllerInput) {
    super(input);
  }
  createConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.createConfig(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, false),
      true
    );
  }
  updateConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.updateConfig(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, false),
      true
    );
  }
  deleteConfig(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => q.deleteConfig(this.input, facts, contract),
      (facts, error) => q.queryWriteFailure(this.input, facts, error, false),
      true
    );
  }
}
export const reportMutationController = defineController({
  name: 'ReportController',
  actions: [...reportReadController.actions, 'createConfig', 'updateConfig', 'deleteConfig'],
  create: (input: ReportMutationControllerInput) => new ReportMutationController(input),
});
