import { field, model } from '@prisma/orm-mongo/contract-builder';

export const progressMongoModels = {
  AsynchProgress: model('AsynchProgress', {
    collection: 'asynchprogress',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      branding: field.objectId().optional(),
      date_started: field.string().optional(),
      date_completed: field.string().optional(),
      started_by: field.string().optional(),
      currentIdx: field.double().optional(),
      targetIdx: field.double().optional(),
      status: field.string().optional(),
      message: field.string().optional(),
      metadata: field.json().optional(),
      relatedRecordId: field.string().optional(),
      taskType: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
};
