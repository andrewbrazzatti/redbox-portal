import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import {
  UserIdentityController,
  userIdentityController,
  type UserIdentityControllerInput,
} from './administrationControllers.js';
import * as l from '../../forms/http/vocabularyActions.js';

export type UserControllerInput = l.FormVocabularyInput & UserIdentityControllerInput;
export class UserController extends UserIdentityController {
  constructor(protected readonly integrationInput: UserControllerInput) {
    super(integrationInput);
  }
  find(request: FastifyRequest, reply: FastifyReply) {
    return readAction(
      request,
      reply,
      facts => l.find(this.integrationInput, facts),
      (facts, error) => l.formVocabularyFailure(this.integrationInput, facts, error, 'find'),
      true
    );
  }
}
export const userController = defineController({
  name: 'UserController',
  actions: [...userIdentityController.actions, 'find'],
  create: (input: UserControllerInput) => new UserController(input),
});
