import { BrandingModel } from '../../model/storage/BrandingModel.js';
import { ListAPIResponse } from '../../model/ListAPIResponse.js';
import type { ValidatedApiRouteRequest } from '../../api-routes/validation.js';
import {
  referenceValue as singleHttpResult,
  referenceData,
  referenceErrors,
  type ReferenceRequest,
  type ReferenceResult,
} from '../../http/actions/reference.js';
import { type ConfigurationReadInput } from '../../configuration/http/readInput.js';

export async function listForms(
  input: Pick<ConfigurationReadInput, 'forms'>,
  req: ReferenceRequest,
  _validated: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand: snapshot } = req.context;
  const brand = Object.assign(new BrandingModel(), snapshot);
  const forms = await singleHttpResult(input.forms.listForms(brand.id));
  const result = new ListAPIResponse();
  result.summary.numFound = forms.length;
  result.records = forms.map(form => input.forms.toPublicForm(form));
  return referenceData(req, result);
}
export async function getForm(
  input: Pick<ConfigurationReadInput, 'forms' | 'loadRecord'>,
  req: ReferenceRequest,
  validated: ValidatedApiRouteRequest
): Promise<ReferenceResult> {
  const { brand: snapshot, actor } = req.context;
  const brand = Object.assign(new BrandingModel(), snapshot);
  const { query } = validated;
  const editable = query.editable !== 'false';
  const form = await singleHttpResult(input.forms.getFormByName(String(query.name), editable, brand.id));
  if (!form) {
    return referenceErrors(req, 404, [{ title: 'Form not found' }]);
  }
  const oid = typeof query.oid === 'string' ? query.oid.trim() : '';
  let record: Awaited<ReturnType<typeof input.loadRecord>> = null;
  let resolved = !oid;
  if (oid) {
    try {
      const loaded = await input.loadRecord(oid);
      if (String((loaded?.metaMetadata as Record<string, unknown> | undefined)?.brandId ?? '').trim() === brand.id) {
        record = loaded;
        resolved = true;
      }
    } catch {
      /* Legacy discovery fails closed when record context cannot be loaded. */
    }
  }
  const operations = resolved
    ? await input.forms.discoverValidationOperations({
        brand,
        form,
        recordType: record
          ? String((record.metaMetadata as Record<string, unknown> | undefined)?.type ?? '')
          : String(query.recordType || form.configuration?.type || '').trim(),
        record,
        user: actor ? { ...actor, roles: [...actor.roles] } : undefined,
        editable,
        targetStep: typeof query.targetStep === 'string' ? query.targetStep.trim() : undefined,
      })
    : [];
  return referenceData(req, input.forms.toPublicForm(form, operations));
}
