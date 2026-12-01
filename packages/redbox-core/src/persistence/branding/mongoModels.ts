import { field, model } from '@prisma/orm-mongo/contract-builder';

export const brandingConfigModel = model('BrandingConfig', {
  collection: 'brandingconfig',
  fields: {
    _id: field.objectId(),
    name: field.string().optional(),
    css: field.string().optional(),
    variables: field.json().optional(),
    version: field.double().optional(),
    hash: field.string().optional(),
    logo: field.json().optional(),
    favicon: field.json().optional(),
    typeface: field.json().optional(),
    draftTypeface: field.json().optional(),
    draftRevision: field.double().optional(),
    createdAt: field.string().optional(),
    updatedAt: field.string().optional(),
  },
});

export const brandingConfigHistoryModel = model('BrandingConfigHistory', {
  collection: 'brandingconfighistory',
  fields: {
    _id: field.objectId(),
    branding: field.objectId().optional(),
    version: field.double().optional(),
    hash: field.string().optional(),
    css: field.string().optional(),
    variables: field.json().optional(),
    typeface: field.json().optional(),
    actorId: field.string().optional(),
    actorDisplayName: field.string().optional(),
    restoredFromVersion: field.double().optional(),
    dateCreated: field.string().optional(),
    createdAt: field.string().optional(),
    updatedAt: field.string().optional(),
  },
});

export const brandingMongoModels = {
  ThemeConfig: model('ThemeConfig', {
    collection: 'themeconfig',
    fields: {
      _id: field.objectId(),
      name: field.string().optional(),
      css: field.string().optional(),
      createdAt: field.string().optional(),
      updatedAt: field.string().optional(),
    },
  }),
};
