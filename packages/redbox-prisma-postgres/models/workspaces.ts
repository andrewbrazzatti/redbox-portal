import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const workspacesPostgresModels = {
  WorkspaceType: model('WorkspaceType', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: text().optional(),
      branding: text().optional(),
      label: text().optional(),
      logo: text().optional(),
      subtitle: text().optional(),
      description: text().optional(),
      externallyProvisioned: field.boolean().optional(),
    },
  }).sql({ table: 'workspacetype' }),
  WorkspaceAsync: model('WorkspaceAsync', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: text().optional(),
      recordType: text().optional(),
      date_started: text().optional(),
      date_completed: text().optional(),
      started_by: text().optional(),
      service: text().optional(),
      method: text().optional(),
      args: field.json().optional(),
      status: text().optional(),
      message: field.json().optional(),
    },
  }).sql({ table: 'workspaceasync' }),
  WorkspaceApp: model('WorkspaceApp', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      app: text().optional(),
      user: text().optional(),
      info: field.json().optional(),
    },
  }).sql({ table: 'workspaceapp' }),
};
