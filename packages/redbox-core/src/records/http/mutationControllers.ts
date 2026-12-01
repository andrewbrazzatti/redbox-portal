import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import * as r from './mutationActions.js';
import * as h from './harvestWriteActions.js';
import {
  type ApiRecordReadControllerInput,
  ApiRecordReadController,
  apiRecordReadController,
  type RecordReadControllerInput,
  RecordReadController,
  recordReadController,
} from './readControllers.js';

export type ApiRecordMutationControllerInput = r.RecordMutationInput &
  h.HarvestMutationInput &
  ApiRecordReadControllerInput;
export class ApiRecordMutationController extends ApiRecordReadController {
  constructor(protected override readonly input: ApiRecordMutationControllerInput) {
    super(input);
  }
  create(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.create(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  updateObjectMeta(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.updateObjectMeta(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  deleteRecord(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.deleteRecord(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  restoreRecord(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.restoreRecord(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  destroyDeletedRecord(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.destroyDeletedRecord(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  transitionWorkflow(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.transitionWorkflow(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  addUserEdit(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.addUserEdit(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  removeUserEdit(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.removeUserEdit(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  addUserView(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.addUserView(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  removeUserView(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.removeUserView(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  addRoleEdit(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.addRoleEdit(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  removeRoleEdit(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.removeRoleEdit(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  addRoleView(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.addRoleView(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  removeRoleView(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.removeRoleView(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  harvest(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => h.harvest(this.input, facts, contract),
      (facts, error) => h.harvestMutationFailure(this.input, facts, error),
      true
    );
  }
  legacyHarvest(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => h.legacyHarvest(this.input, facts, contract),
      (facts, error) => h.harvestMutationFailure(this.input, facts, error),
      true
    );
  }
}
export const apiRecordMutationController = defineController({
  name: 'webservice/RecordController',
  actions: [
    ...apiRecordReadController.actions,
    'create',
    'updateObjectMeta',
    'deleteRecord',
    'restoreRecord',
    'destroyDeletedRecord',
    'transitionWorkflow',
    'addUserEdit',
    'removeUserEdit',
    'addUserView',
    'removeUserView',
    'addRoleEdit',
    'removeRoleEdit',
    'addRoleView',
    'removeRoleView',
    'harvest',
    'legacyHarvest',
  ],
  create: (input: ApiRecordMutationControllerInput) => new ApiRecordMutationController(input),
});

export type RecordMutationControllerInput = r.RecordMutationInput & RecordReadControllerInput;
export class RecordMutationController extends RecordReadController {
  constructor(protected override readonly input: RecordMutationControllerInput) {
    super(input);
  }
  create(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.create(this.input, facts, contract, true),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  update(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.update(this.input, facts, contract),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  delete(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.deleteRecord(this.input, facts, contract, true),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  restoreRecord(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.restoreRecord(this.input, facts, contract, true),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  destroyDeletedRecord(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.destroyDeletedRecord(this.input, facts, contract, true),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
  stepTo(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => r.transitionWorkflow(this.input, facts, contract, true),
      (facts, error) => r.recordMutationFailure(this.input, facts, error),
      true
    );
  }
}
export const recordMutationController = defineController({
  name: 'RecordController',
  actions: [
    ...recordReadController.actions,
    'create',
    'update',
    'delete',
    'restoreRecord',
    'destroyDeletedRecord',
    'stepTo',
  ],
  create: (input: RecordMutationControllerInput) => new RecordMutationController(input),
});
