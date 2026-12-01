import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { runNativePage } from '../../pages/http/pageController.js';
import { shellPage } from '../../pages/browser.js';
import { type UserControllerInput, UserController, userController } from './userController.js';
import {
  type AdminIdentityControllerInput,
  AdminIdentityController,
  adminIdentityController,
} from './administrationControllers.js';
import { type BrowserPageBinding } from '../../pages/http/browserBinding.js';

export interface UserBrowserControllerInput extends UserControllerInput {
  readonly browser: BrowserPageBinding;
}
export class UserBrowserController extends UserController {
  constructor(private readonly browserInput: UserBrowserControllerInput) {
    super(browserInput);
  }
  login(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
  profile(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
  localLogin(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.localLogin(request, reply);
  }
  aafLogin(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.aafLogin(request, reply);
  }
  openidConnectLogin(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.openidConnectLogin(request, reply);
  }
  beginOidc(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.beginOidc(request, reply);
  }
  disallowedHeadRequestHandler(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.disallowedHeadRequestHandler(request, reply);
  }
  info(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.info(request, reply);
  }
  logout(request: FastifyRequest, reply: FastifyReply) {
    return this.browserInput.browser.authentication.logout(request, reply);
  }
}
export const userBrowserController = defineController({
  name: userController.name,
  requires: [...(userController.requires ?? []), 'portal-pages'],
  actions: [
    ...userController.actions,
    'login',
    'profile',
    'localLogin',
    'aafLogin',
    'openidConnectLogin',
    'beginOidc',
    'disallowedHeadRequestHandler',
    'info',
    'logout',
  ],
  create: (input: UserBrowserControllerInput) => new UserBrowserController(input),
});

export interface AdminBrowserControllerInput extends AdminIdentityControllerInput {
  readonly browser: BrowserPageBinding;
}
export class AdminBrowserController extends AdminIdentityController {
  constructor(private readonly browserInput: AdminBrowserControllerInput) {
    super(browserInput);
  }
  harvestRunsIndex(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
  rolesIndex(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
  usersIndex(request: FastifyRequest, reply: FastifyReply) {
    return runNativePage(request, reply, this.browserInput.browser.pages, shellPage, 'shell');
  }
}
export const adminIdentityBrowserController = defineController({
  name: adminIdentityController.name,
  requires: [...(adminIdentityController.requires ?? []), 'portal-pages'],
  actions: [...adminIdentityController.actions, 'harvestRunsIndex', 'rolesIndex', 'usersIndex'],
  create: (input: AdminBrowserControllerInput) => new AdminBrowserController(input),
});
