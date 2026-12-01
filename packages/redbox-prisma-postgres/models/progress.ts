import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, number, referenceFields } from '../referenceFields.ts';

export const progressPostgresModels = {
  AsynchProgress: model('AsynchProgress', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: text().optional(),
      branding: text().optional(),
      date_started: text().optional(),
      date_completed: text().optional(),
      started_by: text().optional(),
      currentIdx: number().optional(),
      targetIdx: number().optional(),
      status: text().optional(),
      message: text().optional(),
      metadata: field.json().optional(),
      relatedRecordId: text().optional(),
      taskType: text().optional(),
    },
  }).sql({ table: 'asynchprogress' }),
};
