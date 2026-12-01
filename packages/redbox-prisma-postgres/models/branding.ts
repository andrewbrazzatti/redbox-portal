import { field, model } from '@prisma/orm-postgres/contract-builder';
import { referenceFields, text } from '../referenceFields.ts';

export const brandingModels = {
  BrandingConfig: model('BrandingConfig', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: field.text().optional(),
      css: field.text().optional(),
      variables: field.json().optional(),
      version: field.float().optional(),
      hash: field.text().optional(),
      logo: field.json().optional(),
      favicon: field.json().optional(),
      typeface: field.json().optional(),
      draftTypeface: field.json().optional(),
      draftRevision: field.float().optional(),
    },
  }).sql({ table: 'brandingconfig' }),
  BrandingConfigHistory: model('BrandingConfigHistory', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      branding: field.text().optional(),
      version: field.float().optional(),
      hash: field.text().optional(),
      css: field.text().optional(),
      variables: field.json().optional(),
      typeface: field.json().optional(),
      actorId: field.text().optional(),
      actorDisplayName: field.text().optional(),
      restoredFromVersion: field.float().optional(),
      dateCreated: field.text().optional(),
    },
  }).sql({ table: 'brandingconfighistory' }),
};

export const brandingPostgresModels = {
  ThemeConfig: model('ThemeConfig', {
    namespace: 'redbox',
    fields: { ...referenceFields(), name: text().optional(), css: text().optional() },
  }).sql({ table: 'themeconfig' }),
};
