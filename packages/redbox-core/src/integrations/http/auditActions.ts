import { ListAPIResponse } from '../../model/ListAPIResponse.js';
import { IntegrationAuditParams } from '../IntegrationAuditParams.js';
import { IntegrationAuditStatus } from '../../model/storage/IntegrationAuditModel.js';
import { referenceData, type ReferenceRequest, type ReferenceResult } from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { type QueryReadInput, prepare, integer, date, QueryInputError } from '../../queries/http/readRequest.js';

export async function getAuditLog(
  input: Pick<QueryReadInput, 'audit'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, brand, user } = prepare(request, valid, false, false);
  let result: unknown;

  const params = Object.assign(new IntegrationAuditParams(), {
    oid: scalar('oid'),
    page: integer(query.page, 1),
    pageSize: integer(query.pageSize, 20),
    dateFrom: date(query.dateFrom, 'dateFrom'),
    dateTo: date(query.dateTo, 'dateTo'),
  });
  if (query.status !== undefined) {
    const status = scalar('status');
    if (!Object.values(IntegrationAuditStatus).includes(status as IntegrationAuditStatus))
      throw new QueryInputError('Invalid status parameter.');
    params.status = status as IntegrationAuditStatus;
  }
  if (params.dateFrom && params.dateTo && params.dateFrom > params.dateTo)
    throw new QueryInputError('dateFrom must precede dateTo.');
  const found = await input.audit.integrationLog(brand, user, scalar('oid'), params);
  result = Object.assign(new ListAPIResponse(), {
    summary: { numFound: found.total, page: params.page },
    records: found.rows,
  });

  return referenceData(request, result);
}
