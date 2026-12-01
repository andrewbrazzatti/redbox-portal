import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const workflowsPostgresModels = {
  WorkflowStep: model('WorkflowStep', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: text().optional(),
      form: text().optional(),
      config: field.json().optional(),
      starting: field.boolean().optional(),
      recordType: text().optional(),
      hidden: field.boolean().optional(),
    },
  }).sql({ table: 'workflowstep' }),
};
