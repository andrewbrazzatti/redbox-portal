import { BrandingModel } from '../../model/storage/BrandingModel.js';
import { referenceErrors, type ReferenceRequest, type ReferenceResult } from '../../http/actions/reference.js';
import { type IntegrationOperationsInput, type Contract, administer } from '../../http/actions/integrationRequest.js';

export function index(
  input: IntegrationOperationsInput,
  req: ReferenceRequest,
  contract: Contract
): Promise<ReferenceResult> {
  return administer(input, req, contract, 'index', async ({ input, req, query, brand }) => {
    const oid = String(query.oid),
      record = await input.records.getMeta(oid);
    if (!record || record.metaMetadata?.brandId !== brand.id) {
      return referenceErrors(req, 404, [{ detail: 'Record not found' }]);
    }
    if (!(await input.search.index(oid, { ...record }))) throw new Error('Index request not accepted');
    const data = { oid, message: 'Index record request added to message queue for processing', details: '' };
    return { data };
  });
}
export function indexAll(
  input: IntegrationOperationsInput,
  req: ReferenceRequest,
  contract: Contract
): Promise<ReferenceResult> {
  return administer(input, req, contract, 'indexAll', async ({ input, actor, brand }) => {
    let read = 0;
    while (true) {
      const page = await input.records.getRecords(
        undefined,
        undefined,
        read,
        100,
        actor.username,
        actor.roles.map(r => ({ id: r.id, name: r.name, branding: { id: r.brandId } })),
        Object.assign(new BrandingModel(), brand),
        undefined,
        undefined,
        undefined
      );
      for (const record of page.items) {
        const copy = { ...record };
        delete copy._id;
        if (!(await input.search.index(String(copy.redboxOid ?? ''), copy)))
          throw new Error('Index request not accepted');
      }
      read += page.items.length;
      if (read >= page.totalItems) break;
      if (!page.items.length) throw new Error('Record listing did not advance');
    }
    const data = { oid: '', message: 'Index all records request added to message queue for processing', details: '' };
    return { data };
  });
}
export function removeAll(
  input: IntegrationOperationsInput,
  req: ReferenceRequest,
  contract: Contract
): Promise<ReferenceResult> {
  return administer(input, req, contract, 'removeAll', async ({ input, brand }) => {
    await input.search.removeBrand(brand.id);
    const data = {
      oid: '',
      message: 'Remove all records request added to message queue for processing',
      details: '',
    };
    return { data };
  });
}
