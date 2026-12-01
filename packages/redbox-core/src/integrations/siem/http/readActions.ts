import { normalizeSiemConfiguration } from '../../../configmodels/SiemConfiguration.js';
import { referenceData, type ReferenceRequest, type ReferenceResult } from '../../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../../api-routes/validation.js';
import { type QueryReadInput, prepare, integer, date, QueryInputError } from '../../../queries/http/readRequest.js';

async function queryGetEvents(
  input: Pick<QueryReadInput, 'siem'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest,
  delivery = false
): Promise<ReferenceResult> {
  const { query, scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;

  const args: Record<string, unknown> = {
    brandId: brand.id,
    limit: integer(query.limit, 50, 1, 500),
    skip: integer(query.offset, 0, 0),
  };
  const fields = !delivery
    ? ['eventType', 'category', 'severity', 'deliveryState']
    : ['eventId', 'destinationId', 'status'];
  for (const field of fields) if (query[field] !== undefined) args[field] = scalar(field);
  const start = date(query.startDate, 'startDate');
  const end = date(query.endDate, 'endDate');
  if (start && end && start > end) throw new QueryInputError('startDate must precede endDate.');
  const dateField = !delivery ? 'occurredAt' : 'startedAt';
  if (start) args[dateField + 'Start'] = start.toISOString();
  if (end) args[dateField + 'End'] = end.toISOString();
  result = !delivery ? await input.siem.queryEvents(args) : await input.siem.getDeliveryStatus(args);

  return referenceData(request, result);
}
export const getEvents = (
  input: Pick<QueryReadInput, 'siem'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
) => queryGetEvents(input, request, valid, false);
export const getDeliveryStatus = (
  input: Pick<QueryReadInput, 'siem'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
) => queryGetEvents(input, request, valid, true);

export async function getSiemConfig(
  input: Pick<QueryReadInput, 'siemConfig'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand } = prepare(request, valid);
  return referenceData(request, normalizeSiemConfiguration((await input.siemConfig(brand.id)) ?? {}));
}
