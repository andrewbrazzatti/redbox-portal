import { bindBrandingControllers } from '../../branding/http/bindings.js';
import type { BrandingUploadInput } from '../../branding/http/brandingUploads.js';
import { bindVocabularyControllers } from '../../vocabulary/http/bindings.js';
import { bindUserController } from '../../identity/http/bindings.js';
import type { BrowserPageBinding } from '../../pages/http/browserBinding.js';
import { integrationDeclarations } from '../../http/routes.js';
import { prepareReferenceRequest } from '../../http/actions/requestPreparation.js';
import { readRequest, applyPreparedReadRequest, readAction } from '../../http/fastify/readActions.js';
import type { RouteBinding } from '../../http/fastify/routes.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import type { PortalApplicationContext } from './application.js';
import { bindControllerFactory } from '../../http/controllers.js';
import { bindFigshareControllers } from '../../integrations/figshare/http/bindings.js';
import { bindSearchIndexController } from '../../queries/http/bindings.js';
import { emailController } from '../../integrations/http/notificationController.js';
import { formVocabularyController } from '../../forms/http/vocabularyController.js';
import { portalReadHttpInputs } from './readHttpPlan.js';
import { portalIdentityHttpInputs } from './identityHttpPlan.js';
import type { BrandingDeliveryCache } from '../../branding/http/brandingDeliveryCache.js';

export function portalIntegrationHttpInputs(portal: PortalApplicationContext) {
  const { data, providers, log } = portal,
    ref = data.reference;
  const audit = (
    actor: { id: string; username: string },
    action: string,
    context: { brandId: string; vocabularyId?: string }
  ) => data.users.get().addUserAuditEvent({ ...actor }, action, context);
  return {
    vocabulary: {
      get vocabulary() {
        return ref.vocabulary.get();
      },
      audit,
      log,
    },
    rva: {
      get rva() {
        return data.rva.get();
      },
      get vocabulary() {
        return ref.vocabulary.get();
      },
      audit,
      log,
    },
    branding: {
      get branding() {
        return ref.branding.get();
      },
      audit,
      log,
    },
    figshare: {
      get vocabulary() {
        return providers.figshareVocabulary.get();
      },
      audit,
      log,
    },
    operations: {
      get records() {
        return data.records.get();
      },
      get search() {
        return data.search.get();
      },
      get email() {
        return providers.email.get();
      },
      audit,
      log,
    },
    lookups: {
      get vocabulary() {
        return ref.vocabulary.get();
      },
      get lookups() {
        return data.lookups.get();
      },
      get users() {
        return data.users.get();
      },
      log,
    },
  };
}
export function portalIntegrationControllers(
  portal: PortalApplicationContext,
  selected: ReadonlySet<string>,
  cache: BrandingDeliveryCache,
  browser?: BrowserPageBinding,
  delivery?: { readonly delivery: import('../../branding/http/brandingDelivery.js').BrandingDelivery },
  uploads?: BrandingUploadInput
) {
  const input = portalIntegrationHttpInputs(portal);
  const bindings = [
    ...bindVocabularyControllers(input.vocabulary, input.rva, browser),
    ...bindBrandingControllers(input.branding, delivery, uploads),
    ...bindFigshareControllers(input.figshare),
    bindSearchIndexController(portalReadHttpInputs(portal).queries, input.operations),
    bindControllerFactory(emailController, input.operations),
    bindControllerFactory(formVocabularyController, input.lookups),
    bindUserController(portalIdentityHttpInputs(portal, () => cache.invalidate()).users, input.lookups, browser),
  ].filter(binding => selected.has(binding.factory.name));
  const preparations = new Map(
    integrationDeclarations.flatMap(route =>
      'preparation' in route && route.preparation
        ? [[route.controller + '\0' + route.action, route.preparation] as const]
        : []
    )
  );
  const preparationFor = (binding: RouteBinding) => {
    const { controller, action } = binding.route.declaration;
    return preparations.get(controller + '\0' + action);
  };
  return {
    hasPreparation: (binding: RouteBinding) => preparationFor(binding) !== undefined,
    controllers: bindings.map(binding => binding.factory),
    bindings,
    async prepareRequest(binding: RouteBinding, request: FastifyRequest, reply: FastifyReply) {
      const preparation = preparationFor(binding);
      if (!preparation) return;
      const facts = readRequest(request);
      try {
        applyPreparedReadRequest(request, await prepareReferenceRequest(input.branding, facts, preparation.request));
      } catch (error) {
        return readAction(
          request,
          reply,
          async () => {
            throw error;
          },
          facts => preparation.failure(input.branding, facts, error),
          true
        );
      }
    },
  };
}
