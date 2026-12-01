import type { FastifyRequest, FastifyReply } from 'fastify';
import { defineController } from '../../http/controllers.js';
import { readAction } from '../../http/fastify/readActions.js';
import { resolvedRequestContract } from '../../http/fastify/validation.js';
import * as b from './brandingOperations.js';
import type { BrandingDelivery } from './brandingDelivery.js';
import type { BrandingUploadInput } from './brandingUploads.js';
import { brandingUploadAction } from './uploadBoundary.js';

export type ApiBrandingControllerInput = b.BrandingOperationsInput;
export class ApiBrandingController {
  constructor(protected readonly input: ApiBrandingControllerInput) {}
  config(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.config(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  draft(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.draft(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  deleteFace(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.deleteFace(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  useDefault(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.useDefault(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  revert(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.revert(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  preview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.preview(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  versions(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.versions(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  versionPreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.versionPreview(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  publish(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.publish(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  restore(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.restore(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  rollback(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.rollback(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  history(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.history(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
}
export const apiBrandingController = defineController({
  name: 'webservice/BrandingController',
  actions: [
    'config',
    'draft',
    'deleteFace',
    'useDefault',
    'revert',
    'preview',
    'versions',
    'versionPreview',
    'publish',
    'restore',
    'rollback',
    'history',
  ],
  create: (input: ApiBrandingControllerInput) => new ApiBrandingController(input),
});
export type BrandingAppControllerInput = b.BrandingOperationsInput;
export class BrandingAppController {
  constructor(protected readonly input: BrandingAppControllerInput) {}
  config(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.config(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  draft(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.draft(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  deleteFace(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.deleteFace(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  useDefault(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.useDefault(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  revert(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.revert(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  preview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.preview(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  versions(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.versions(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  versionPreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.versionPreview(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  publish(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.publish(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  restore(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.restore(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
  rollback(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.rollback(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
}
export const brandingAppController = defineController({
  name: 'BrandingAppController',
  actions: [
    'config',
    'draft',
    'deleteFace',
    'useDefault',
    'revert',
    'preview',
    'versions',
    'versionPreview',
    'publish',
    'restore',
    'rollback',
  ],
  create: (input: BrandingAppControllerInput) => new BrandingAppController(input),
});
export type BrandingControllerInput = b.BrandingOperationsInput;
export class BrandingController {
  constructor(protected readonly input: BrandingControllerInput) {}
  createPreview(request: FastifyRequest, reply: FastifyReply) {
    const contract = resolvedRequestContract(request);
    return readAction(
      request,
      reply,
      facts => b.createPreview(this.input, facts, contract),
      (facts, error) => b.brandingOperationFailure(this.input, facts, error),
      true
    );
  }
}
export const brandingController = defineController({
  name: 'BrandingController',
  actions: ['createPreview'],
  create: (input: BrandingControllerInput) => new BrandingController(input),
});

export interface BrandingAssetControllerInput extends BrandingControllerInput {
  readonly delivery: BrandingDelivery;
}
/** Preserve the existing browser mutation identity and expose delivery explicitly. */
export class BrandingAssetController extends BrandingController {
  constructor(protected readonly assetInput: BrandingAssetControllerInput) {
    super(assetInput);
  }
  renderCss(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderCss(request, reply);
  }
  renderPreviewCss(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderPreviewCss(request, reply);
  }
  renderImage(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderImage(request, reply);
  }
  renderFavicon(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderFavicon(request, reply);
  }
  renderFont(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderFont(request, reply);
  }
  renderApiB(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderApiB(request, reply);
  }
  renderSwaggerJSON(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderSwaggerJSON(request, reply);
  }
  renderSwaggerYAML(request: FastifyRequest, reply: FastifyReply) {
    return this.assetInput.delivery.renderSwaggerYAML(request, reply);
  }
}
export const brandingAssetController = defineController({
  name: brandingController.name,
  requires: ['portal-pages'],
  actions: [
    ...brandingController.actions,
    'renderCss',
    'renderPreviewCss',
    'renderImage',
    'renderFavicon',
    'renderFont',
    'renderApiB',
    'renderSwaggerJSON',
    'renderSwaggerYAML',
  ],
  create: (input: BrandingAssetControllerInput) => new BrandingAssetController(input),
});

export type ApiBrandingUploadControllerInput = ApiBrandingControllerInput & { readonly uploads: BrandingUploadInput };
export class ApiBrandingUploadController extends ApiBrandingController {
  constructor(private readonly uploadInput: ApiBrandingUploadControllerInput) {
    super(uploadInput);
  }
  uploadFace(request: FastifyRequest, reply: FastifyReply) {
    return brandingUploadAction(this.uploadInput.uploads, 'uploadFace', request, reply);
  }
  logo(request: FastifyRequest, reply: FastifyReply) {
    return brandingUploadAction(this.uploadInput.uploads, 'logo', request, reply);
  }
  favicon(request: FastifyRequest, reply: FastifyReply) {
    return brandingUploadAction(this.uploadInput.uploads, 'favicon', request, reply);
  }
}
export const apiBrandingUploadController = defineController({
  name: apiBrandingController.name,
  requires: ['portal-raw-http'],
  actions: [...apiBrandingController.actions, 'uploadFace', 'logo', 'favicon'],
  create: (input: ApiBrandingUploadControllerInput) => new ApiBrandingUploadController(input),
});
export type BrandingAppUploadControllerInput = BrandingAppControllerInput & { readonly uploads: BrandingUploadInput };
export class BrandingAppUploadController extends BrandingAppController {
  constructor(private readonly uploadInput: BrandingAppUploadControllerInput) {
    super(uploadInput);
  }
  uploadFace(request: FastifyRequest, reply: FastifyReply) {
    return brandingUploadAction(this.uploadInput.uploads, 'uploadFace', request, reply);
  }
  logo(request: FastifyRequest, reply: FastifyReply) {
    return brandingUploadAction(this.uploadInput.uploads, 'logo', request, reply);
  }
  favicon(request: FastifyRequest, reply: FastifyReply) {
    return brandingUploadAction(this.uploadInput.uploads, 'favicon', request, reply);
  }
}
export const brandingAppUploadController = defineController({
  name: brandingAppController.name,
  requires: ['portal-raw-http'],
  actions: [...brandingAppController.actions, 'uploadFace', 'logo', 'favicon'],
  create: (input: BrandingAppUploadControllerInput) => new BrandingAppUploadController(input),
});
