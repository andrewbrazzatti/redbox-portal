import { field, model, index } from '@prisma/orm-mongo/contract-builder';

export const translationsMongoModels = {
  I18nBundle: model('I18nBundle', {
    collection: 'i18nbundle',
    fields: {
      _id: field.objectId(),
      branding: field.objectId().optional(),
      locale: field.string().optional(),
      displayName: field.string().optional(),
      namespace: field.string().optional(),
      enabled: field.bool().optional(),
      data: field.json().optional(),
      uid: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ uid: 1 }, { unique: true, name: 'i18nbundle_uid_unique' })],
  }),
  I18nTranslation: model('I18nTranslation', {
    collection: 'i18ntranslation',
    fields: {
      _id: field.objectId(),
      branding: field.objectId().optional(),
      bundle: field.objectId().optional(),
      locale: field.string().optional(),
      key: field.string().optional(),
      namespace: field.string().optional(),
      value: field.json().optional(),
      category: field.string().optional(),
      description: field.string().optional(),
      contentFormat: field.string().optional(),
      uid: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
    indexes: [index({ uid: 1 }, { unique: true, name: 'i18ntranslation_uid_unique' })],
  }),
};
