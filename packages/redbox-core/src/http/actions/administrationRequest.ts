import type { ILogger } from '@researchdatabox/sails-ng-common';
import type { ApiRouteDefinition } from '../../api-routes/types.js';
import { validateApiRouteRequest, type ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import { administratorRefusal } from '../actors.js';
import {
  referenceErrors,
  referenceValidationErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from './reference.js';

export interface AdministrationAuditInput {
  audit(
    actor: { id: string; username: string },
    action: string,
    context: { brandId: string; configKey?: string }
  ): Promise<unknown>;
  readonly log: ILogger;
}
/** HEAD denial intentionally precedes actor/context validation for the three admin GET declarations. */
export function administrationPrelude(request: ReferenceRequest, admin = false): ReferenceResult | void {
  if (admin && request.method === 'HEAD')
    return { kind: 'empty', status: 405, headers: { Allow: 'GET' }, body: undefined };
  const refusal = administratorRefusal(request.context.actor, request.context.brand.id);
  if (refusal) return referenceErrors(request, refusal.status, [{ detail: refusal.detail }]);
}
export type Contract = Pick<ApiRouteDefinition, 'request'>;
export async function administer(
  request: ReferenceRequest,
  contract: Contract,
  admin: boolean,
  action: (valid: ValidatedApiRouteRequest) => Promise<ReferenceResult>
) {
  const refusal = administrationPrelude(request, admin);
  if (refusal) return refusal;
  const valid = validateApiRouteRequest(request, contract);
  if (!valid.valid) return referenceValidationErrors(request, valid.issues);
  return action(valid);
}
