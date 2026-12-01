import { field, model } from '@prisma/orm-mongo/contract-builder';

export const recordSchemaMongoModels = {
  RecordSchemaArtifact: model('RecordSchemaArtifact', {
    collection: 'recordschemaartifact',
    fields: {
      _id: field.objectId(),
      digest: field.string().optional(),
      document: field.json().optional(),
      contractFormat: field.string().optional(),
      completeness: field.string().optional(),
      byteLength: field.double().optional(),
      createdAt: field.date().optional(),
      updatedAt: field.date().optional(),
      lastAccessedAt: field.date().optional(),
    },
  }),
  RecordSchemaReference: model('RecordSchemaReference', {
    collection: 'recordschemareference',
    fields: {
      _id: field.objectId(),
      referenceKey: field.string().optional(),
      digest: field.string().optional(),
      kind: field.string().optional(),
      brand: field.string().optional(),
      portal: field.string().optional(),
      schemaKind: field.string().optional(),
      recordType: field.string().optional(),
      oid: field.string().optional(),
      operation: field.string().optional(),
      owner: field.string().optional(),
      purpose: field.string().optional(),
      expiresAt: field.date().optional(),
      createdAt: field.date().optional(),
      updatedAt: field.date().optional(),
    },
  }),
};
