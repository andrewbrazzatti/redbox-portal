import { ListAPIResponse } from '../../model/ListAPIResponse.js';
import {
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { type QueryReadInput, prepare, integer, date, QueryInputError } from '../../queries/http/readRequest.js';

async function queryListRuns(
  input: Pick<QueryReadInput, 'harvest'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest,
  events = false
): Promise<ReferenceResult> {
  const { query, scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;

  const page = integer(query.page, 1);
  const pageSize = Math.min(integer(query.pageSize, 20), 100);
  const dateFrom = date(query.dateFrom, 'dateFrom');
  const dateTo = date(query.dateTo, 'dateTo');
  if (dateFrom && dateTo && dateFrom > dateTo) throw new QueryInputError('dateFrom must precede dateTo.');
  if (events && !(await input.harvest.runExists(brand, scalar('id')))) {
    return referenceErrors(request, 404, [{ detail: 'Harvest run not found.' }]);
  }
  const args = { ...query, page, pageSize, dateFrom, dateTo };
  const found = !events
    ? await input.harvest.listRuns(brand, args)
    : await input.harvest.listRunEvents(brand, scalar('id'), args);
  result = Object.assign(new ListAPIResponse(), {
    summary: { numFound: found.total, page, start: (page - 1) * pageSize },
    records: found.rows,
  });

  return referenceData(request, result);
}
export const listRuns = (
  input: Pick<QueryReadInput, 'harvest'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
) => queryListRuns(input, request, valid, false);
export const listRunEvents = (
  input: Pick<QueryReadInput, 'harvest'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
) => queryListRuns(input, request, valid, true);

export async function getRun(
  input: Pick<QueryReadInput, 'harvest'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;
  result = await input.harvest.getRun(brand, scalar('id'));
  if (!result) {
    return referenceErrors(request, 404, [{ detail: 'Harvest run not found.' }]);
  }

  return referenceData(request, result);
}
