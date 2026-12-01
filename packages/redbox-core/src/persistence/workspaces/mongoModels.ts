import { field, model } from '@prisma/orm-mongo/contract-builder';

export const workspacesMongoModels = {
  WorkspaceApp: model('WorkspaceApp', {
    collection: 'workspaceapp',
    fields: {
      _id: field.objectId(),
      app: field.string().optional(),
      user: field.objectId().optional(),
      info: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
  WorkspaceAsync: model('WorkspaceAsync', {
    collection: 'workspaceasync',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      recordType: field.string().optional(),
      date_started: field.string().optional(),
      date_completed: field.string().optional(),
      started_by: field.string().optional(),
      service: field.string().optional(),
      method: field.string().optional(),
      args: field.json().optional(),
      status: field.string().optional(),
      message: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
  WorkspaceType: model('WorkspaceType', {
    collection: 'workspacetype',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      branding: field.objectId().optional(),
      label: field.string().optional(),
      logo: field.string().optional(),
      subtitle: field.string().optional(),
      description: field.string().optional(),
      externallyProvisioned: field.bool().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
};
