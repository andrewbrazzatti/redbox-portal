import { field, model } from '@prisma/orm-mongo/contract-builder';

export const formsMongoModels = {
  Form: model('Form', {
    collection: 'form',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      branding: field.objectId().optional(),
      configuration: field.json().optional(),
      attachmentFields: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
};
