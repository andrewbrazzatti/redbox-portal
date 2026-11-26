import { administratorRefusal } from '../actors.js';
import { referenceErrors, type ReferenceRequest } from './reference.js';
/** The same retained actor/brand guard runs before validation and provider mapping. */
export function integrationAdministratorPrelude(request: ReferenceRequest) {
  const { actor, brand } = request.context;
  const refusal = administratorRefusal(actor, brand.id);
  if (refusal) return referenceErrors(request, refusal.status, [{ detail: refusal.detail }]);
}
