import { type BrandingCollection, brandingFields } from './fields.js';
import { normalizePersistenceFields } from '../fieldNormalization.js';
import type { BrandingValues } from '../../branding/BrandingRepository.js';

export const normalizeBrandingFields = (
  collection: BrandingCollection,
  values: BrandingValues,
  patch: boolean
): BrandingValues => normalizePersistenceFields(brandingFields[collection], values, patch);
