import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import { dashboardReadError } from '../../http/actions/reference.js';
import type { MetadataReadInput } from '../../records/http/referenceInput.js';
import {
  listTargets,
  getWorkflowTarget,
  getViewTarget,
  getWorkflowFields,
  getViewFields,
  migrationPreflight,
  retiredOperation,
} from './readActions.js';

export interface DashboardConfigControllerInput extends Pick<MetadataReadInput, 'dashboardConfig'> {}
export class DashboardConfigController {
  constructor(protected readonly input: DashboardConfigControllerInput) {}
  async listTargets(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => listTargets(this.input, facts), dashboardReadError);
  }
  async getWorkflowTarget(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getWorkflowTarget(this.input, facts), dashboardReadError);
  }
  async getViewTarget(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getViewTarget(this.input, facts), dashboardReadError);
  }
  async getWorkflowFields(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getWorkflowFields(this.input, facts), dashboardReadError);
  }
  async getViewFields(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getViewFields(this.input, facts), dashboardReadError);
  }
  async migrationPreflight(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => migrationPreflight(this.input, facts), dashboardReadError);
  }
  async retiredOperation(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => retiredOperation(this.input, facts), dashboardReadError);
  }
}
export const dashboardConfigController = defineController({
  name: 'webservice/DashboardConfigController',
  actions: [
    'listTargets',
    'getWorkflowTarget',
    'getViewTarget',
    'getWorkflowFields',
    'getViewFields',
    'migrationPreflight',
    'retiredOperation',
  ],
  create: (input: DashboardConfigControllerInput) => new DashboardConfigController(input),
});

export const browserDashboardConfigController = defineController({
  name: 'DashboardConfigController',
  actions: ['listTargets', 'getWorkflowTarget', 'getViewTarget', 'getWorkflowFields', 'getViewFields'],
  create: (input: DashboardConfigControllerInput) => new DashboardConfigController(input),
});
