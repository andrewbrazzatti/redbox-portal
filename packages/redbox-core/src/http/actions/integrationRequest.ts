import type { ILogger } from '@researchdatabox/sails-ng-common';
import type { Services as Email } from '../../integrations/Email.js';
import type { Services as Solr } from '../../queries/Solr.js';
import type { RecordsService } from '../../records/RecordsService.js';
import type { ApiRouteDefinition } from '../../api-routes/types.js';
import { validateApiRouteRequest } from '../../api-routes/validation.js';
import {
  referenceData,
  referenceErrors,
  referenceValidationErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from './reference.js';
import { integrationAdministratorPrelude } from './integrationGuard.js';
import type { AuthenticatedActor } from '../context.js';

export type Contract = Pick<ApiRouteDefinition, 'request'>;
export interface IntegrationOperationsInput {
  readonly records: Pick<RecordsService, 'getRecords' | 'getMeta'>;
  readonly search: Pick<Solr.SolrSearchService, 'index' | 'removeBrand'>;
  readonly email: Pick<Email.Email, 'evaluateProperties' | 'sendMessage'>;
  audit(actor: { id: string; username: string }, action: string, context: { brandId: string }): Promise<unknown>;
  readonly log: ILogger;
}
export function integrationOperationFailure(
  input: Pick<IntegrationOperationsInput, 'log'>,
  req: ReferenceRequest
): ReferenceResult {
  req.recordFailure?.();
  input.log.error('Integration administration operation failed');
  return referenceErrors(req, 500, [
    { detail: 'An error has occurred. Some effects may have completed; review current state before retrying.' },
  ]);
}
type Ready = {
  input: IntegrationOperationsInput;
  req: ReferenceRequest;
  body: unknown;
  query: Record<string, unknown>;
  actor: AuthenticatedActor;
  brand: ReferenceRequest['context']['brand'];
};
export async function administer(
  input: IntegrationOperationsInput,
  req: ReferenceRequest,
  contract: Contract,
  action: string,
  run: (ready: Ready) => Promise<ReferenceResult | { data: unknown }>
): Promise<ReferenceResult> {
  const refusal = integrationAdministratorPrelude(req);
  if (refusal) return refusal;
  const valid = validateApiRouteRequest(req, contract);
  if (!valid.valid) return referenceValidationErrors(req, valid.issues);
  const { actor, brand } = req.context;
  const result = await run({ input, req, body: valid.body, query: valid.query, actor: actor!, brand });
  if ('status' in result) return result;
  await input.audit(actor!, action, { brandId: brand.id });
  return referenceData(req, result.data);
}
