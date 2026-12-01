import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, number, referenceFields } from '../referenceFields.ts';

export const auditPostgresModels = {
  RecordAudit: model('RecordAudit', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      redboxOid: text().optional(),
      occurredAt: text().optional(),
      user: field.json().optional(),
      record: field.json().optional(),
      dateCreated: text().optional(),
      action: text().optional(),
      executionSummary: field.json().optional(),
      concurrency: field.json().optional(),
    },
  }).sql({ table: 'recordaudit' }),
  IntegrationAudit: model('IntegrationAudit', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      redboxOid: text().optional(),
      brandId: text().optional(),
      integrationName: text().optional(),
      integrationAction: text().optional(),
      triggeredBy: text().optional(),
      status: text().optional(),
      message: text().optional(),
      errorDetail: text().optional(),
      httpStatusCode: number().optional(),
      traceId: text().optional(),
      spanId: text().optional(),
      parentSpanId: text().optional(),
      startedAt: text().optional(),
      completedAt: text().optional(),
      durationMs: number().optional(),
      requestSummary: field.json().optional(),
      responseSummary: field.json().optional(),
      dateCreated: text().optional(),
    },
  }).sql({ table: 'integrationaudit' }),
};
