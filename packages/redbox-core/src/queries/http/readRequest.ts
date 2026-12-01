import { assertNamedQueryParameterSafe, NamedQueryParameterError } from '../namedQueryParameters.js';
import type { Services as NamedQueries } from '../NamedQueries.js';
import { Services as Reports } from '../Reports.js';
import type { HarvestHistory } from '../HarvestHistory.js';
import type { SiemReads } from '../SiemReads.js';
import { AuditReadError, type RecordAuditViews } from '../RecordAuditViews.js';
import type { SolrReads } from '../SolrReads.js';
import type { RecordTypes } from '../../recordTypes/index.js';
import { UserModel } from '../../model/storage/UserModel.js';
import { BrandingModel } from '../../model/storage/BrandingModel.js';
import {
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';

export interface QueryReadInput {
  readonly queries: Pick<
    NamedQueries.NamedQueryService,
    'list' | 'getSupportedCollections' | 'getNamedQueryConfig' | 'performNamedQueryFromConfig'
  >;
  readonly reports: Pick<
    Reports.Reports,
    'get' | 'getReportDto' | 'getResults' | 'getCSVResult' | 'listConfigs' | 'getConfig' | 'previewConfig'
  >;
  readonly harvest: Pick<HarvestHistory, 'listRuns' | 'getRun' | 'runExists' | 'listRunEvents'>;
  readonly siem: Pick<SiemReads, 'queryEvents' | 'getDeliveryStatus'>;
  readonly audit: Pick<
    RecordAuditViews,
    'audit' | 'permissions' | 'integrationAudit' | 'integrationStatus' | 'integrationLog'
  >;
  readonly search: Pick<SolrReads, 'searchFuzzy'>;
  readonly recordTypes: Pick<RecordTypes, 'get'>;
  readonly returnFields: string[];
  siemConfig(brandId: string): Promise<unknown>;
}
export class QueryInputError extends Error {
  public readonly status = 400;
}
/** The retained adapter returns this request-level refusal before report failures. */
class QueryActorRequiredError extends Error {}
function requireQueryActor(request: ReferenceRequest) {
  const actor = request.context.actor;
  if (!actor) throw new QueryActorRequiredError();
  return actor;
}
/** Only domain-owned validation/refusal errors carry public diagnostics. */
export function queryFailure(error: unknown): { status: number; message: string } {
  if (
    (error instanceof NamedQueryParameterError ||
      error instanceof QueryInputError ||
      error instanceof AuditReadError ||
      error instanceof Reports.ReportConfigServiceError) &&
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500
  )
    return { status: error.status, message: error.message };
  return { status: 500, message: 'Internal server error' };
}
export function integer(value: unknown, fallback: number, minimum = 1, maximum = Number.MAX_SAFE_INTEGER): number {
  if (value === undefined || value === '') return fallback;
  // API contract validation normalizes integer query strings before dispatch.
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value)))
    throw new QueryInputError('Invalid pagination parameter.');
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum)
    throw new QueryInputError('Invalid pagination parameter.');
  return parsed;
}
export function date(value: unknown, field: string): Date | undefined {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value)))
    throw new QueryInputError('Invalid ' + field + ' parameter.');
  return new Date(value);
}

export function queryReadFailure(
  request: ReferenceRequest,
  error: unknown,
  browserReport = false,
  download = false
): ReferenceResult {
  if (error instanceof QueryActorRequiredError)
    return referenceErrors(request, 403, [{ detail: 'view-error-no-permissions' }]);
  if (browserReport) request.recordFailure?.();
  const { status, message } = queryFailure(error);
  return browserReport
    ? {
        ...referenceData(request, { status: false, message }),
        status: download && !(error instanceof NamedQueryParameterError) ? 200 : status,
      }
    : referenceErrors(request, status, [{ detail: message }]);
}
export function prepare(
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest,
  preview = false,
  recordAudit = false
) {
  const query = valid.query,
    body = valid.body;
  // Reject structured values before they reach query paths, dates, or report templates.
  const scalar = (name: string, fallback = '', predicate = false) => {
    // POST preview filters historically use path > body > query.
    const previewBody =
      preview && body && typeof body === 'object' && !Array.isArray(body)
        ? (body as Record<string, unknown>)[name]
        : undefined;
    const value = request.params[name] ?? previewBody ?? query[name] ?? fallback;
    if (predicate) assertNamedQueryParameterSafe(name, { type: 'string' }, value);
    if (typeof value !== 'string' || [...value].some(character => character.charCodeAt(0) < 32))
      throw new QueryInputError('Invalid parameter: ' + name);
    return value;
  };
  if (recordAudit) {
    for (const key of Object.keys(query)) scalar(key);
    integer(query.page, 1);
    integer(query.pageSize, 20);
  }
  const parameters = { param: (name: string) => scalar(name, '', true) || undefined };
  const { brand: snapshot, portal } = request.context;
  const actor = requireQueryActor(request);
  const brand = Object.assign(new BrandingModel(), snapshot);
  const user = Object.assign(new UserModel(), {
    ...actor,
    type: actor.type ?? '',
    name: actor.name ?? '',
    email: actor.email ?? '',
    roles: actor.roles.map(r => ({
      id: r.id,
      branding: Object.assign(new BrandingModel(), { id: r.brandId }),
      name: r.name ?? '',
      users: [],
    })),
  });

  return { query, body, scalar, parameters, brand, user, portal };
}
