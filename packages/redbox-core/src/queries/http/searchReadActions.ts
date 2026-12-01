import { normalizeSearchQuery } from './searchQuery.js';
import {
  referenceData,
  referenceValue as singleHttpResult,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { type QueryReadInput, prepare, QueryInputError } from './readRequest.js';

export async function search(
  input: Pick<QueryReadInput, 'recordTypes' | 'returnFields' | 'search'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, brand, user } = prepare(request, valid, false, false);
  let result: unknown;

  const type = scalar('type');
  const core = type
    ? (await singleHttpResult(input.recordTypes.get(brand, type)))?.searchCore
    : scalar('core', 'default');
  if (type && !core) throw new QueryInputError('Record Type provided is not valid');
  const normalized = normalizeSearchQuery(query);
  const entries = (name: string) =>
    Object.entries(normalized[name] as Record<string, unknown>).map(([name, value]) => {
      if (
        !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ||
        (value != null && typeof value !== 'string' && typeof value !== 'number')
      )
        throw new QueryInputError('Invalid search field');
      return { name, value: value as string | number | null };
    });
  result = await input.search.searchFuzzy(
    core,
    type,
    scalar('workflow'),
    scalar('searchStr'),
    entries('exactNames'),
    entries('facetNames'),
    brand,
    user,
    user.roles,
    input.returnFields
  );

  return referenceData(request, result);
}
