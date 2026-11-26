import { brandingFields } from './fields.js';
import { normalizePersistenceFields } from '../fieldNormalization.js';
import type { BrandingValues } from './BrandingRepository.js';

export const normalizeBrandingFields = (collection: string, values: BrandingValues, patch: boolean): BrandingValues =>
  normalizePersistenceFields(brandingFields[collection], values, patch);
