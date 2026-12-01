import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const translationsPostgresModels = {
  I18nBundle: model('I18nBundle', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      branding: text().optional(),
      locale: text().optional(),
      displayName: text().optional(),
      namespace: text().optional(),
      enabled: field.boolean().optional(),
      data: field.json().optional(),
      uid: text().optional().unique(),
    },
  }).sql({ table: 'i18nbundle' }),
  I18nTranslation: model('I18nTranslation', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      branding: text().optional(),
      bundle: text().optional(),
      locale: text().optional(),
      key: text().optional(),
      namespace: text().optional(),
      value: field.json().optional(),
      category: text().optional(),
      description: text().optional(),
      contentFormat: text().optional(),
      uid: text().optional().unique(),
    },
  }).sql({ table: 'i18ntranslation' }),
};
