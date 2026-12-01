import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { referenceRead } from '../../http/fastify/referenceReads.js';
import { dashboardReadError } from '../../http/actions/reference.js';
import type { MetadataReadInput } from '../../records/http/referenceInput.js';
import { get, getOne } from './readActions.js';

export interface WorkspaceTypesControllerInput extends Pick<MetadataReadInput, 'workspaceTypes'> {}
export class WorkspaceTypesController {
  constructor(protected readonly input: WorkspaceTypesControllerInput) {}
  async get(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => get(this.input, facts), dashboardReadError);
  }
  async getOne(request: FastifyRequest, reply: FastifyReply): Promise<unknown> {
    return referenceRead(request, reply, (facts, _valid) => getOne(this.input, facts), dashboardReadError);
  }
}
export const workspaceTypesController = defineController({
  name: 'WorkspaceTypesController',
  actions: ['get', 'getOne'],
  create: (input: WorkspaceTypesControllerInput) => new WorkspaceTypesController(input),
});
