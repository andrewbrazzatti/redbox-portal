import type { FastifyRequest } from 'fastify';
import { addDataStreamsRoute, getMetaRoute } from '../../api-routes/groups/records';
import { HttpIdentity } from '../../authentication/HttpIdentity';
import { requestContext } from '../../http/context';
import { datastreamReadRoutes } from '../../http/datastreamRoutes';
import { requestPathname } from '../../http/fastify/router';
import { identityAdministrationDeclarations } from '../../http/identityRoutes';
import { integrationDeclarations } from '../../http/integrationRoutes';
import { mutationDeclarations } from '../../http/mutationRoutes';
import { progressOperationRoutes } from '../../http/progressRoutes';
import { recordQueryReadDeclarations } from '../../http/readRoutes';
import { referenceReadDeclarations } from '../../http/referenceRoutes';
import { uploadDeclarations } from '../../http/uploadRoutes';
import { BrandingModel } from '../../model/storage/BrandingModel';
import { getBrandingRepository } from '../../persistence/branding/runtime';
import { getIdentityRepositories } from '../../persistence/identity/runtime';
import { createPortalFastifyApplication, type PortalApplicationOptions } from './application';
import { createPortalFastifyHost } from './host';

export function createDefaultPortalApplication(
  options: PortalApplicationOptions
): ReturnType<typeof createPortalFastifyApplication> {
  const declarations = [
    ...new Set([
      ...referenceReadDeclarations,
      ...recordQueryReadDeclarations,
      ...datastreamReadRoutes,
      ...uploadDeclarations,
      ...identityAdministrationDeclarations,
      ...mutationDeclarations,
      ...integrationDeclarations,
      ...progressOperationRoutes,
      getMetaRoute,
      addDataStreamsRoute,
    ]),
  ];
  return createPortalFastifyApplication({ ...options, http: { declarations, pages: {}, progress: true } });
}

export function createDefaultPortalHost(
  portal: Awaited<ReturnType<typeof createPortalFastifyApplication>>
): ReturnType<typeof createPortalFastifyHost> {
  const { data, providers, config, owner } = portal;
  const ref = data.reference;
  const rootContext = config.server.rootContext;
  const brandForRequest = (request: FastifyRequest) => {
    const { branding } = request.params as { branding?: unknown };
    const name = typeof branding === 'string' ? branding : (request.session.branding ?? config.auth.defaultBrand);
    const brand = ref.branding.get().getBrand(name);
    if (!brand) throw new Error('Authentication brand is unavailable.');
    return brand;
  };
  const defaultAuth = () =>
    ref.appConfigs.get().getAppConfigurationForBrand(ref.branding.get().getDefault().name).auth ??
    config.brandingConfigurationDefaults.auth;
  let identity: HttpIdentity | undefined;

  return createPortalFastifyHost(portal, {
    authentication: () => ({
      identity: (identity ??= new HttpIdentity(getIdentityRepositories(owner))),
      accounts: data.accounts.get(),
      config: defaultAuth(),
      brand: brandForRequest,
    }),
    login: {
      get credentialFields() {
        return [
          defaultAuth().local?.usernameField ?? 'username',
          defaultAuth().local?.passwordField ?? 'password',
        ] as const;
      },
      validContext: (brand, selectedPortal) =>
        !!ref.branding.get().getBrand(brand) && portal.installation.portals.includes(selectedPortal),
      brandId: name => ref.branding.get().getBrand(name).id,
      postLoginPath: (brand, selectedPortal) => {
        const redirect =
          ref.appConfigs.get().getAppConfigurationForBrand(brand).auth?.local?.postLoginRedir ??
          defaultAuth().local?.postLoginRedir ??
          'home';
        return `${rootContext}/${brand}/${selectedPortal}/${redirect.replace(/^\//, '')}`;
      },
      audit: async (action, actor, request) => {
        await data.users.get().addUserAuditEvent({ ...actor }, action, { brandId: brandForRequest(request).id });
      },
      loginFailure: request => {
        const params = request.params as { portal?: unknown };
        const body = request.body as Record<string, unknown> | undefined;
        const username = body?.[defaultAuth().local?.usernameField ?? 'username'];
        return providers.security.get().emitSecurityEvent({
          brandId: brandForRequest(request).id,
          portalId: String(params.portal ?? body?.portal ?? request.session.portal ?? config.auth.defaultPortal),
          eventType: 'authentication.login.failure',
          category: 'authentication',
          source: 'Authentication',
          ...(typeof username === 'string' && username.length > 0 && username.length <= 4096
            ? { subject: { username } }
            : {}),
          requestContext: {
            method: request.method,
            path: (requestPathname(request.raw.url ?? '/') ?? '/').slice(rootContext.length),
          },
        });
      },
    },
    policies: {
      // Resolve repositories lazily, after the owned application initializes.
      branding: { getBrand: (...args) => getBrandingRepository(owner).getBrand(...args) },
      pathRules: ref.pathRules,
      defaultUnauthenticatedRole: brand =>
        ref.roles.get().getDefUnathenticatedRole(Object.assign(new BrandingModel(), brand)),
      emitRequestFailure: (request, eventType, source) => {
        const context = requestContext(request);
        return providers.security.get().emitSecurityEvent({
          brandId: context.brand.id,
          portalId: context.portal,
          eventType,
          source,
          category: 'authorization',
          requestContext: {
            method: request.method,
            path: (requestPathname(request.raw.url ?? '/') ?? '/').slice(rootContext.length),
          },
        });
      },
    },
  });
}
