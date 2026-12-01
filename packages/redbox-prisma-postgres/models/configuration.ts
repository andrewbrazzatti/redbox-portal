import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const configurationPostgresModels = {
  AppConfig: model('AppConfig', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      branding: text().optional(),
      configKey: text().optional(),
      configData: field.json().optional(),
    },
  }).sql({ table: 'appconfig' }),
  AppConfigSecretLease: model('AppConfigSecretLease', {
    namespace: 'redbox',
    fields: {
      id: text().column('_id').id(),
      owner: text().optional(),
      expiresAt: field.temporal.timestamptzJsDate(),
      cacheToken: text().optional(),
    },
  }).sql({ table: 'appconfigsecretlocks' }),
};
