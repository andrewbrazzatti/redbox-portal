import {
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { type QueryReadInput, prepare, integer } from './readRequest.js';

export async function executeNamedQuery(
  input: Pick<QueryReadInput, 'queries'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;

  const config = await input.queries.getNamedQueryConfig(brand, scalar('queryName'));
  if (!config) {
    return referenceErrors(request, 400, [{ title: 'Named query not found' }]);
  }
  result = await input.queries.performNamedQueryFromConfig(
    config,
    { ...query },
    brand,
    integer(query.start, 0, 0),
    integer(query.rows, 10, 1, 100)
  );

  return referenceData(request, result);
}

export async function listQueries(
  input: Pick<QueryReadInput, 'queries'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand } = prepare(request, valid, false, false);
  let result: unknown;
  result = await input.queries.list(brand);

  return referenceData(request, result);
}

export async function getCollections(
  input: Pick<QueryReadInput, 'queries'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const {} = prepare(request, valid, false, false);
  let result: unknown;
  result = input.queries.getSupportedCollections();

  return referenceData(request, result);
}

export async function getQuery(
  input: Pick<QueryReadInput, 'queries'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query: _query, scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;
  result = await input.queries.getNamedQueryConfig(brand, scalar('name'));
  if (!result) {
    return referenceErrors(request, 404, [{ detail: `Named query '${scalar('name')}' not found` }]);
  }

  return referenceData(request, result);
}
