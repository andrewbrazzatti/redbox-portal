import { referenceData, type ReferenceRequest, type ReferenceResult } from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { type QueryReadInput, prepare } from '../../queries/http/readRequest.js';

export async function getAuditData(
  input: Pick<QueryReadInput, 'audit'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, brand, user, portal } = prepare(request, valid, false, true);
  let result: unknown;
  result = await input.audit.audit(
    brand,
    user,
    scalar('oid'),
    query,
    `/${brand.name}/${portal}/api/records/audit/${encodeURIComponent(scalar('oid'))}`
  );

  return referenceData(request, result);
}

export async function getPermissionsData(
  input: Pick<QueryReadInput, 'audit'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { scalar, brand, user } = prepare(request, valid, false, true);
  let result: unknown;
  result = await input.audit.permissions(brand, user, scalar('oid'));

  return referenceData(request, result);
}

export async function getIntegrationAuditData(
  input: Pick<QueryReadInput, 'audit'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, brand, user } = prepare(request, valid, false, true);
  let result: unknown;
  result = await input.audit.integrationAudit(brand, user, scalar('oid'), query);

  return referenceData(request, result);
}

export async function getIntegrationStatusData(
  input: Pick<QueryReadInput, 'audit'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, brand, user } = prepare(request, valid, false, true);
  let result: unknown;
  result = await input.audit.integrationStatus(brand, user, scalar('oid'), query);

  return referenceData(request, result);
}
