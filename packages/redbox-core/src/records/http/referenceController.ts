import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import { dashboardReadError } from '../../http/actions/reference.js';
import type { MetadataReadInput } from './referenceInput.js';
import { getAllTypes, getType, getWorkflowSteps } from '../../recordTypes/http/browserReads.js';
import {
  getAllDashboardTypes,
  getDashboardType,
  getDashboardView,
  getDashboardWorkflowSettings,
  getDashboardViewSettings,
} from '../../dashboards/http/readActions.js';
import * as f from '../../forms/http/deliveryActions.js';

export interface RecordReferenceControllerInput
  extends
    Pick<MetadataReadInput, 'recordTypes' | 'workflowSteps' | 'dashboardTypes' | 'dashboardConfig'>,
    f.FormDeliveryInput {}
export class RecordReferenceController {
  constructor(protected readonly input: RecordReferenceControllerInput) {}
  async getAllTypes(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getAllTypes(this.input, facts), dashboardReadError);
  }
  async getType(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getType(this.input, facts), dashboardReadError);
  }
  async getWorkflowSteps(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getWorkflowSteps(this.input, facts), dashboardReadError);
  }
  async getAllDashboardTypes(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(
      request,
      reply,
      (facts, _valid) => getAllDashboardTypes(this.input, facts),
      dashboardReadError
    );
  }
  async getDashboardType(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getDashboardType(this.input, facts), dashboardReadError);
  }
  async getDashboardView(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getDashboardView(this.input, facts), dashboardReadError);
  }
  async getDashboardWorkflowSettings(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(
      request,
      reply,
      (facts, _valid) => getDashboardWorkflowSettings(this.input, facts),
      dashboardReadError
    );
  }
  async getDashboardViewSettings(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(
      request,
      reply,
      (facts, _valid) => getDashboardViewSettings(this.input, facts),
      dashboardReadError
    );
  }
  async getForm(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, facts => f.getForm(this.input, facts));
  }
}
export const recordReferenceController = defineController({
  name: 'RecordController',
  actions: [
    'getAllTypes',
    'getType',
    'getWorkflowSteps',
    'getAllDashboardTypes',
    'getDashboardType',
    'getDashboardView',
    'getDashboardWorkflowSettings',
    'getDashboardViewSettings',
    'getForm',
  ],
  create: (input: RecordReferenceControllerInput) => new RecordReferenceController(input),
});
