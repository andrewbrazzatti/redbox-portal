import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const formsPostgresModels = {
  Form: model('Form', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: text().optional(),
      branding: text().optional(),
      configuration: field.json().optional(),
      attachmentFields: field.json().optional(),
    },
  }).sql({ table: 'form' }),
};
