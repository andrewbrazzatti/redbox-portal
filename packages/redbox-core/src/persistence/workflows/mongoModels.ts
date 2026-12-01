import { field, model } from '@prisma/orm-mongo/contract-builder';

export const workflowsMongoModels = {
  WorkflowStep: model('WorkflowStep', {
    collection: 'workflowstep',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      form: field.objectId().optional(),
      config: field.json().optional(),
      starting: field.bool().optional(),
      recordType: field.objectId().optional(),
      hidden: field.bool().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
};
