import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { type QueryReadInput, queryReadFailure } from './readRequest.js';
import { executeNamedQuery } from './namedQueryReadActions.js';
import { listConfigs, previewConfig, getConfig, get, getResults, downloadCSV } from './reportReadActions.js';

export type ApiReportReadControllerInput = Pick<QueryReadInput, 'queries' | 'reports'>;
export class ApiReportReadController {
  constructor(protected readonly input: ApiReportReadControllerInput) {}
  async executeNamedQuery(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => executeNamedQuery(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async listConfigs(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => listConfigs(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async previewConfig(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => previewConfig(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
  async getConfig(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getConfig(this.input, facts, valid, false),
      (facts, error) => queryReadFailure(facts, error, false, false),
      false
    );
  }
}
export const apiReportReadController = defineController({
  name: 'webservice/ReportController',
  actions: ['executeNamedQuery', 'listConfigs', 'previewConfig', 'getConfig'],
  create: (input: ApiReportReadControllerInput) => new ApiReportReadController(input),
});

export type ReportReadControllerInput = Pick<QueryReadInput, 'reports'>;
export class ReportReadController {
  constructor(protected readonly input: ReportReadControllerInput) {}
  async listConfigs(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => listConfigs(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, true, false),
      false
    );
  }
  async previewConfig(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => previewConfig(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, true, false),
      false
    );
  }
  async getConfig(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getConfig(this.input, facts, valid, true),
      (facts, error) => queryReadFailure(facts, error, true, false),
      false
    );
  }
  async get(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => get(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, true, false),
      false
    );
  }
  async getResults(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => getResults(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, true, false),
      false
    );
  }
  async downloadCSV(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return readAction(
      request,
      reply,
      (facts, valid) => downloadCSV(this.input, facts, valid),
      (facts, error) => queryReadFailure(facts, error, true, true),
      false
    );
  }
}
export const reportReadController = defineController({
  name: 'ReportController',
  actions: ['listConfigs', 'previewConfig', 'getConfig', 'get', 'getResults', 'downloadCSV'],
  create: (input: ReportReadControllerInput) => new ReportReadController(input),
});
