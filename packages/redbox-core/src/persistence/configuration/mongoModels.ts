import { field, model } from '@prisma/orm-mongo/contract-builder';

export const configurationMongoModels = {
  AppConfig: model('AppConfig', {
    collection: 'appconfig',
    fields: {
      _id: field.objectId(),
      branding: field.objectId().optional(),
      configKey: field.string().optional(),
      configData: field.json().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
  AppConfigSecretLease: model('AppConfigSecretLease', {
    collection: 'appconfigsecretlocks',
    fields: {
      _id: field.string(),
      owner: field.string().optional(),
      expiresAt: field.date(),
      cacheToken: field.string().optional(),
    },
  }),
};
