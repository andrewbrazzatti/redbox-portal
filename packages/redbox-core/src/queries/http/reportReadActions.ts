import { NamedQueryParameterError } from '../namedQueryParameters.js';
import { ReportConfig } from '../../model/config/ReportConfig.js';
import { type ReportConfigDto } from '../Reports.js';
import {
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { create as attachment } from 'content-disposition';
import { type QueryReadInput, prepare, integer, QueryInputError, queryFailure } from './readRequest.js';

export async function listConfigs(
  input: Pick<QueryReadInput, 'reports'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand } = prepare(request, valid, false, false);
  let result: unknown;
  result = await input.reports.listConfigs(brand);

  return referenceData(request, result);
}

export async function getConfig(
  input: Pick<QueryReadInput, 'reports'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest,
  browserReport = false
): Promise<ReferenceResult> {
  const { scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;
  result = await input.reports.getConfig(brand, scalar('name'));
  if (!result) {
    if (browserReport)
      return { ...referenceData(request, { status: false, message: 'Report not found' }), status: 404 };
    else return referenceErrors(request, 404, [{ title: 'Report not found' }]);
  }

  return referenceData(request, result);
}

export async function previewConfig(
  input: Pick<QueryReadInput, 'reports'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { body, parameters, brand } = prepare(request, valid, true, false);
  let result: unknown;
  result = await input.reports.previewConfig(brand, body as ReportConfigDto, parameters);

  return referenceData(request, result);
}

export async function get(
  input: Pick<QueryReadInput, 'reports'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { scalar, brand } = prepare(request, valid, false, false);
  let result: unknown;

  const report = await input.reports.get(brand, scalar('name'));
  if (!report) {
    return referenceErrors(request, 404, [{ title: 'Report not found' }]);
  }
  result = input.reports.getReportDto(Object.assign(new ReportConfig(), report));

  return referenceData(request, result);
}

export async function getResults(
  input: Pick<QueryReadInput, 'reports'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { query, scalar, parameters, brand } = prepare(request, valid, false, false);
  let result: unknown;

  const start = integer(query.start, 0, 0),
    rows = integer(query.rows, 10);
  const chronicle = { addInfo: request.observe };
  chronicle?.addInfo?.({ reportName: scalar('name'), reportPagingStart: start, reportPagingRows: rows });
  try {
    const found = await input.reports.getResults(brand, scalar('name'), parameters, start, rows);
    result = found ? { ...found, success: true } : { status: false, message: null };
    if (found)
      chronicle?.addInfo?.({
        reportResultPage: {
          total: found.total,
          pageNum: found.pageNum,
          recordPerPage: found.recordsPerPage,
          recordCount: found.records?.length ?? 0,
          success: true,
        },
      });
  } catch (error) {
    if (error instanceof QueryInputError || error instanceof NamedQueryParameterError) throw error;
    request.recordFailure?.();
    result = { status: false, message: queryFailure(error).message };
  }

  return referenceData(request, result);
}

export async function downloadCSV(
  input: Pick<QueryReadInput, 'reports'>,
  request: ReferenceRequest,
  valid: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { body: _body, scalar, parameters, brand } = prepare(request, valid, false, false);
  let _result: unknown;

  request.observe?.({ reportName: scalar('name') });
  const csv = await input.reports.getCSVResult(brand, scalar('name'), parameters);
  return {
    kind: 'text',
    status: 200,
    headers: { 'Content-Disposition': attachment(scalar('name') + '.csv'), 'Content-Type': 'text/csv; charset=utf-8' },
    body: csv,
  };
}
