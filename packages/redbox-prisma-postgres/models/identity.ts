import { field, model } from '@prisma/orm-postgres/contract-builder';
import { text, referenceFields } from '../referenceFields.ts';

export const identityPostgresModels = {
  User: model('User', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      username: text().optional(),
      password: text().optional(),
      lastLogin: text().optional(),
      type: text().optional(),
      name: text().optional(),
      email: text().optional(),
      token: text().optional(),
      additionalAttributes: field.json().optional(),
      linkedPrimaryUserId: text().optional(),
      accountLinkState: text().optional(),
      loginDisabled: field.boolean().optional(),
      displayname: text().optional(),
      cn: text().optional(),
      edupersonscopedaffiliation: text().optional(),
      edupersontargetedid: text().optional(),
      edupersonprincipalname: text().optional(),
      givenname: text().optional(),
      surname: text().optional(),
    },
  }).sql({ table: 'user' }),
  Role: model('Role', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      name: text().optional(),
      branding: text().optional(),
    },
  }).sql({ table: 'role' }),
  UserLink: model('UserLink', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      primaryUserId: text().optional(),
      primaryUsername: text().optional(),
      secondaryUserId: text().optional(),
      secondaryUsername: text().optional(),
      brandId: text().optional(),
      status: text().optional(),
      createdBy: text().optional(),
      notes: text().optional(),
    },
  }).sql({ table: 'userlink' }),
  UserAudit: model('UserAudit', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      user: field.json().optional(),
      action: text().optional(),
      additionalContext: field.json().optional(),
    },
  }).sql({ table: 'useraudit' }),
  PathRule: model('PathRule', {
    namespace: 'redbox',
    fields: {
      ...referenceFields(),
      path: text().optional(),
      role: text().optional(),
      branding: text().optional(),
      can_read: field.boolean().optional(),
      can_write: field.boolean().optional(),
      custom: text().optional(),
      can_update: field.boolean().optional(),
    },
  }).sql({ table: 'pathrule' }),
  RoleMembership: model('RoleMembership', {
    namespace: 'redbox',
    fields: {
      id: text().column('_id').id(),
      user_roles: text().optional(),
      role_users: text().optional(),
    },
  }).sql({ table: 'role_users__user_roles' }),
};
