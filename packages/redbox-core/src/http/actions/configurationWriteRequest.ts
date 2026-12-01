import type { AppConfigs } from '../../configuration/AppConfigs.js';
import type { I18nEntries } from '../../translations/I18nEntries.js';
import { Services as Dashboard } from '../../dashboards/DashboardConfig.js';
import { SiemConfigurationError } from '../../configmodels/SiemConfiguration.js';
import { BrandingModel } from '../../model/storage/BrandingModel.js';
import type { ApiRouteDefinition } from '../../api-routes/types.js';
import { validateApiRouteRequest } from '../../api-routes/validation.js';
import { apiNoCacheHeaders } from '../apiResponses.js';
import {
  jsonResult,
  referenceData,
  referenceErrors,
  referenceValidationErrors,
  dashboardReadError,
  type ReferenceRequest,
  type ReferenceResult,
} from './reference.js';

export interface ConfigurationWriteInput {
  readonly appConfigs: Pick<AppConfigs, 'createOrUpdateConfig' | 'resetConfigOverride'>;
  readonly translations: Pick<I18nEntries, 'setEntry' | 'deleteEntry' | 'setBundle' | 'updateBundleEnabled'>;
  readonly dashboardConfig: Pick<
    Dashboard.DashboardConfig,
    'saveTargetSettings' | 'validateTargetSettings' | 'previewCopy' | 'applyCopy'
  >;
  reloadTranslations(brandId: string): Promise<void>;
}
export class ConfigurationInputError extends Error {}
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new ConfigurationInputError('Request body must be an object');
  return Object.fromEntries(Object.entries(value).filter(([key]) => key !== '_csrf'));
}
export function retiredOperation(): never {
  throw new Dashboard.DashboardConfigError(
    'legacy-operation-retired',
    'This dashboard configuration operation has been retired. Dashboard profiles, defaults and overrides were replaced by independent settings for each workflow stage and dashboard-view step. Use GET /api/dashboard-config/targets, GET|PUT /api/dashboard-config/workflows/:recordType/:stage, GET|PUT /api/dashboard-config/views/:view/:step and the /api/dashboard-config/copy operations.',
    { replacement: '/api/dashboard-config/targets' }
  );
}
/** The preceding configuration actions validate the envelope before Zod, and
 * retired routes fail before inspecting their body or actor. No new actor policy. */
export function configurationWritePrelude(req: ReferenceRequest, action: string): void {
  if (Array.isArray(req.params.key)) req.params.key = req.params.key.join('/');
  if (action === 'retiredOperation') retiredOperation();
  if (req.method !== 'DELETE' && !(action === 'updateBundleEnabled' && req.body === undefined)) object(req.body);
}
export function configurationWriteFailure(
  req: ReferenceRequest,
  error: unknown,
  dashboard: boolean,
  browser: boolean,
  action: string,
  translation = false
): ReferenceResult {
  if (translation) {
    req.observe?.({ [action === 'setEntryApp' ? 'translationSetEntryFailed' : 'translationSetBundleFailed']: true });
    req.recordFailure?.();
  }
  if (error instanceof ConfigurationInputError || error instanceof SiemConfigurationError)
    return referenceErrors(req, 400, [{ detail: error.message }]);
  if (dashboard) return dashboardReadError(req, error);
  if (browser && error instanceof Error && Reflect.get(error, 'status') === 410)
    return jsonResult({ message: error.message }, 410);
  throw error;
}
export type Contract = Pick<ApiRouteDefinition, 'request'>;
type Ready = {
  body: Record<string, unknown>;
  query: Record<string, unknown>;
  brand: BrandingModel;
  scalar: (name: string) => string;
  options: Dashboard.DashboardCallerOptions;
};
export function prepare(
  req: ReferenceRequest,
  contract: Contract,
  action: string
): { refusal: ReferenceResult } | Ready {
  configurationWritePrelude(req, action);
  let body =
    req.method === 'DELETE' || (action === 'updateBundleEnabled' && req.body === undefined) ? {} : object(req.body);
  const valid = validateApiRouteRequest(req, contract);
  if (!valid.valid) return { refusal: referenceValidationErrors(req, valid.issues) };
  if (valid.body !== undefined) body = object(valid.body);
  const brand = Object.assign(new BrandingModel(), req.context.brand);
  const scalar = (name: string) => {
    const raw = req.params[name];
    const value = name === 'key' && Array.isArray(raw) ? raw.join('/') : raw;
    if (typeof value !== 'string' || !value.trim() || [...value].some(c => c.charCodeAt(0) < 32))
      throw new ConfigurationInputError('Invalid parameter: ' + name);
    return value;
  };
  const { actor, portal } = req.context;
  const options: Dashboard.DashboardCallerOptions = actor
    ? {
        caller: {
          brand,
          user: {
            ...actor,
            type: actor.type ?? '',
            name: actor.name ?? '',
            email: actor.email ?? '',
            roles: actor.roles.map(role => ({ ...role, name: role.name ?? '' })),
          },
        },
        portal,
      }
    : {};
  return { body, query: valid.query, brand, scalar, options };
}
export async function write(
  req: ReferenceRequest,
  contract: Contract,
  action: string,
  browser: boolean,
  dashboard: boolean,
  run: (facts: Ready) => Promise<unknown>,
  headers = {}
): Promise<ReferenceResult> {
  const facts = prepare(req, contract, action);
  if ('refusal' in facts) return facts.refusal;
  const result = await run(facts);
  return browser && !dashboard && action !== 'updateBundleEnabled'
    ? jsonResult(result, 200, { ...apiNoCacheHeaders, ...headers })
    : referenceData(req, result, headers);
}
