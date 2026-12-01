import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, number, date } from '../referenceFields.ts';

export const recordSchemaPostgresModels = {
  RecordSchemaArtifact: model('RecordSchemaArtifact', {
    namespace: 'redbox',
    fields: {
      id: text().column('_id').id(),
      digest: text().optional().unique(),
      document: field.json().optional(),
      contractFormat: text().optional(),
      completeness: text().optional(),
      byteLength: number().optional(),
      createdAt: date().optional(),
      updatedAt: date().optional(),
      lastAccessedAt: date().optional(),
    },
  }).sql({ table: 'recordschemaartifact' }),
  RecordSchemaReference: model('RecordSchemaReference', {
    namespace: 'redbox',
    fields: {
      id: text().column('_id').id(),
      referenceKey: text().optional().unique(),
      digest: text().optional(),
      kind: text().optional(),
      brand: text().optional(),
      portal: text().optional(),
      schemaKind: text().optional(),
      recordType: text().optional(),
      oid: text().optional(),
      operation: text().optional(),
      owner: text().optional(),
      purpose: text().optional(),
      expiresAt: date().optional(),
      createdAt: date().optional(),
      updatedAt: date().optional(),
    },
  }).sql({ table: 'recordschemareference' }),
};
