import { buildApiBlueprint } from './apib.js';
import { buildOpenApiDocument } from './openapi.js';
import { getRedboxRoleExtension, type AuthRuleLike, ensureUniqueApiRoutes, toRouteMap } from './helpers.js';
import type { ApiRouteDefinition, ApiRouteProvider } from './types.js';
import { coreApiRouteGroups } from '../http/routes.js';

const apiDocumentInfo = {
  title: 'ReDBox Portal API',
  version: '1.0.0',
  description: 'Contract-first API routes for the ReDBox Portal',
} as const;

export function registerCoreApiRoutes(): ApiRouteDefinition[] {
  return [...ensureUniqueApiRoutes(coreApiRouteGroups.flat(), 'core API routes')];
}

export interface ApiRouteConfiguration {
  readonly auth?: { readonly rules?: readonly AuthRuleLike[] };
  readonly apiRoutesHooks?: readonly ApiRouteProvider[];
}

export function registerHookApiRoutes(configuration?: ApiRouteConfiguration): ApiRouteDefinition[] {
  const hookProviders = configuration?.apiRoutesHooks;
  if (!Array.isArray(hookProviders)) {
    return [];
  }
  const routes = hookProviders
    .flatMap(provider => {
      if (typeof provider === 'function') {
        const providedRoutes = provider();
        return Array.isArray(providedRoutes) ? providedRoutes : [];
      }
      return [];
    })
    .filter((route): route is ApiRouteDefinition => typeof route === 'object' && route !== null && 'path' in route);
  return [...ensureUniqueApiRoutes(routes, 'hook API routes')];
}

export function getMergedApiRoutes(configuration?: ApiRouteConfiguration): ApiRouteDefinition[] {
  const routes = [
    ...ensureUniqueApiRoutes(
      [...registerCoreApiRoutes(), ...registerHookApiRoutes(configuration)],
      'merged API routes'
    ),
  ];
  const rules = configuration?.auth?.rules;
  if (!rules) return routes;
  return routes.map(route => {
    const { ['x-redbox-roles']: _oldRoles, ...extensions } = route.extensions ?? {};
    return { ...route, extensions: { ...extensions, ...getRedboxRoleExtension(route.path, rules) } };
  });
}

export function getCoreApiRouteMap() {
  return toRouteMap(registerCoreApiRoutes());
}

function buildApiOpenApiDocumentForRoutes(
  routes: readonly ApiRouteDefinition[],
  options: { branding?: string; portal?: string } = {}
) {
  return buildOpenApiDocument(routes, apiDocumentInfo, options);
}

function buildApiBlueprintForRoutes(
  routes: readonly ApiRouteDefinition[],
  options: { branding?: string; portal?: string } = {}
) {
  return buildApiBlueprint(routes, options);
}

export function buildCoreApiOpenApiDocument(options: { branding?: string; portal?: string } = {}) {
  return buildApiOpenApiDocumentForRoutes(registerCoreApiRoutes(), options);
}

export function buildMergedApiOpenApiDocument(
  options: { branding?: string; portal?: string } = {},
  configuration?: ApiRouteConfiguration
) {
  return buildApiOpenApiDocumentForRoutes(getMergedApiRoutes(configuration), options);
}

export function buildCoreApiBlueprint(options: { branding?: string; portal?: string } = {}) {
  return buildApiBlueprintForRoutes(registerCoreApiRoutes(), options);
}

export function buildMergedApiBlueprint(
  options: { branding?: string; portal?: string } = {},
  configuration?: ApiRouteConfiguration
) {
  return buildApiBlueprintForRoutes(getMergedApiRoutes(configuration), options);
}
