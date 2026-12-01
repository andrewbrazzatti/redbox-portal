import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { deliverDynamicAsset, type DynamicPageAssetsInput } from '../dynamicAssets.js';
import { pagePreparationFailure } from './responses.js';

export interface DynamicAssetControllerInput {
  readonly dynamic: DynamicPageAssetsInput;
}
async function deliver(
  request: FastifyRequest,
  reply: FastifyReply,
  input: DynamicAssetControllerInput,
  action: string
) {
  try {
    return await deliverDynamicAsset(request, reply, input.dynamic, action);
  } catch (error) {
    return pagePreparationFailure(request, reply, error);
  }
}
export class DynamicAssetController {
  constructor(private readonly input: DynamicAssetControllerInput) {}
  get(request: FastifyRequest, reply: FastifyReply) {
    return deliver(request, reply, this.input, 'get');
  }
  getFormCompiledItems(request: FastifyRequest, reply: FastifyReply) {
    return deliver(request, reply, this.input, 'getFormCompiledItems');
  }
  getAdminReportTemplates(request: FastifyRequest, reply: FastifyReply) {
    return deliver(request, reply, this.input, 'getAdminReportTemplates');
  }
  getRecordDashboardTemplates(request: FastifyRequest, reply: FastifyReply) {
    return deliver(request, reply, this.input, 'getRecordDashboardTemplates');
  }
  getDashboardViewTemplates(request: FastifyRequest, reply: FastifyReply) {
    return deliver(request, reply, this.input, 'getDashboardViewTemplates');
  }
}
export const dynamicAssetController = defineController({
  name: 'DynamicAssetController',
  requires: ['portal-pages'],
  actions: [
    'get',
    'getFormCompiledItems',
    'getAdminReportTemplates',
    'getRecordDashboardTemplates',
    'getDashboardViewTemplates',
  ],
  create: (input: DynamicAssetControllerInput) => new DynamicAssetController(input),
});
