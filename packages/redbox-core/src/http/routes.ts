import {
  recordsBodyFallback,
  recordEntityTagResponseHeaders,
  recordSchemaDiscoveryResponseHeaders,
  recordResponseWithTag,
  recordResponseWithTagAndSchemaDiscovery,
  recordConcurrencyFailureResponses,
  recordPermissionMutationResponses,
  recordLifecycleMutationResponses,
  recordMutationWithSchemaHeaders,
  recordListLegacyFallbacks,
  recordAuditLegacyFallbacks,
  recordDownloadLegacyFallbacks,
} from '../records/http/schemas.js';
import {
  recordSchemaRequestHeaders,
  createRecordSchemaParams,
  updateRecordSchemaParams,
  immutableRecordSchemaParams,
  recordSchemaResponseHeaders,
  recordSchemaCanonicalResponseHeaders,
  schemaResponse,
  notModifiedResponse,
  recordSchemaProblemResponses,
  recordSchemaSecurity,
} from '../recordSchema/http/schemas.js';
import {
  controller,
  tags,
  targetField,
  settingsField,
  dataResponse,
  errorsDescription,
  workflowParams,
  viewParams,
  saveBody,
  copyBody,
  applyBody,
  jsonBody,
  retiredDescription,
} from '../dashboards/http/schemas.js';
import {
  taxonomySummarySchema,
  syncPreviewSchema,
  pagedSyncPreviewSchema,
  applyResultSchema,
  figshareSourceSchema,
  figshareCategorySchema,
  previewBodySchema,
  applyBodySchema,
} from '../integrations/figshare/http/vocabularySchemas.js';
import {
  crosswalkSchema,
  mappingSchema,
  localEntrySchema,
  usageSchema,
} from '../integrations/figshare/http/crosswalkSchemas.js';
import {
  configSchema,
  testSchema,
  errorResponse,
  anyObject,
  listResponse,
  siemEventsQuery,
  siemDeliveryStatusQuery,
} from '../integrations/siem/http/schemas.js';
import { apiRoute } from '../api-routes/route-factory.js';
import { recordSchemaResolverOpenApiExtension } from '../api-routes/record-schema-openapi.js';
import {
  arrayField,
  apiErrorResponseSchema,
  apiHarvestResponseSchema,
  binaryField,
  datastreamSummarySchema,
  datastreamUploadResponseSchema,
  datastreamParams,
  datastreamUploadBody,
  deletedRecordListItemSchema,
  oidParams,
  objectField,
  objectMetadataReadResponseSchema,
  recordAuditEntrySchema,
  recordAuditQuery,
  recordDownloadQuery,
  recordHarvestQuery,
  harvestRouteResponseSchema,
  legacyRecordUpdateQuery,
  recordListQuery,
  recordListItemSchema,
  recordDeleteQuery,
  recordMetadataReadResponseSchema,
  recordMutationHeaders,
  recordOperationQuery,
  recordSaveFailureResponseSchema,
  recordSaveSuccessResponseSchema,
  recordUpdateQuery,
  recordTypeParams,
  recordPermissionsReadResponseSchema,
  listApiResponseSchema,
  responseField,
  stringField,
  recordTypeSchema,
  apiActionResponseSchema,
  createUserApiResponseSchema,
  idParams,
  roleSummarySchema,
  userRecordSchema,
  linkedUserSummarySchema,
  statusMessageResponseSchema,
  userApiTokenApiResponseSchema,
  userAuditResponseSchema,
  userLinkResponseSchema,
  userSearchQuery,
  formSchema,
  appConfigValueSchema,
  anyField,
  booleanField,
  integerField,
  translationBundleSchema,
  translationEntrySchema,
  apiObjectActionResponseSchema,
  searchResultsSchema,
  recordSearchQuery,
  namedQueryResponseRecordSchema,
  harvestRunDetailResponseSchema,
  harvestRunEventSchema,
  harvestRunSummarySchema,
  vocabularySchema,
  vocabularyTreeNodeSchema,
  notificationBody,
} from '../api-routes/schemas/common.js';
import { z } from '../api-routes/zod-openapi.js';
import {
  RECORD_SCHEMA_CREATE_ROUTE_PATH,
  RECORD_SCHEMA_IMMUTABLE_ROUTE_PATH,
  RECORD_SCHEMA_UPDATE_ROUTE_PATH,
} from '../api-routes/record-schema-response.js';
import type { ApiRouteDefinition } from '../api-routes/types.js';
import { normalizeSearchQuery } from '../queries/http/searchQuery.js';

import {
  brandingAdminStateSchema,
  brandingDraftBody,
  brandingExpectedRevisionBody,
  brandingFaceUploadBody,
  brandingHistoryRecordSchema,
  brandingLogoResponseSchema,
  brandingPreviewResponseSchema,
  brandingPublishBody,
  brandingPublishStateResponseSchema,
  brandingRestoreBody,
  brandingRollbackResponseSchema,
  brandingSlotParams,
  brandingVersionEntrySchema,
  brandingVersionIdParams,
  faviconUploadBody,
  logoUploadBody,
} from '../branding/http/schemas.js';
import {
  brandingPreviewPreparation,
  brandingOperationFailure,
  type BrandingOperationsInput,
} from '../branding/http/brandingOperations.js';
import type { ReferenceRequest, ReferenceResult } from './actions/reference.js';
import type { RequestPreparation } from './actions/requestPreparation.js';
import { optionalSyncBodyPreparation, vocabularyIntegrationFailure } from '../vocabulary/http/integrationActions.js';

// Records

export const createRecordRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/metadata/:recordType',
  'webservice/RecordController',
  'create',
  {
    params: objectField({ branding: stringField(), portal: stringField(), recordType: stringField() }, [
      'branding',
      'portal',
      'recordType',
    ]),
    query: recordOperationQuery,
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'Record metadata payload', true) } },
    },
  },
  {
    tags: ['Records'],
    summary: 'Create record metadata',
    extensions: recordSchemaResolverOpenApiExtension('create'),
    responses: {
      201: {
        description: 'Record created',
        content: { 'application/json': { schema: recordSaveSuccessResponseSchema } },
        headers: {
          Location: stringField('Location of the created record'),
          ...recordEntityTagResponseHeaders,
          ...recordSchemaDiscoveryResponseHeaders,
        },
      },
      400: responseField(recordSaveFailureResponseSchema, 'Invalid request or record validation failure'),
      403: responseField(recordSaveFailureResponseSchema, 'Record or operation authorization failure'),
      500: responseField(recordSaveFailureResponseSchema, 'Legacy or system save failure'),
    },
  }
);

export const updateMetaRoute = apiRoute(
  'put',
  '/:branding/:portal/api/records/metadata/:oid',
  'webservice/RecordController',
  'updateMeta',
  {
    params: oidParams,
    query: recordUpdateQuery,
    headers: recordMutationWithSchemaHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'Record metadata payload', true) } },
    },
    legacyParamFallbacks: {
      merge: recordsBodyFallback,
      datastreams: recordsBodyFallback,
    },
  },
  {
    tags: ['Records'],
    summary: 'Update record metadata',
    extensions: recordSchemaResolverOpenApiExtension('update'),
    responses: {
      200: recordResponseWithTagAndSchemaDiscovery(recordSaveSuccessResponseSchema, 'Record metadata updated'),
      400: recordResponseWithTag(recordSaveFailureResponseSchema, 'Invalid request or record validation failure'),
      403: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record or operation authorization failure'),
      ...recordConcurrencyFailureResponses,
      500: recordResponseWithTag(recordSaveFailureResponseSchema, 'Legacy or system save failure'),
    },
  }
);

export const harvestRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/harvest/:recordType',
  'webservice/RecordController',
  'harvest',
  {
    params: recordTypeParams,
    query: recordHarvestQuery,
    body: { content: { 'application/json': { schema: objectField({}, [], 'Harvest payload', true) } } },
    legacyParamFallbacks: {
      updateMode: recordsBodyFallback,
    },
  },
  {
    tags: ['Records'],
    summary: 'Harvest record metadata',
    responses: {
      200: responseField(harvestRouteResponseSchema, 'Harvest results'),
      400: responseField(apiErrorResponseSchema, 'Bad request'),
      500: responseField(apiErrorResponseSchema, 'Internal server error'),
    },
  }
);

export const legacyHarvestRoute = apiRoute(
  'post',
  '/:branding/:portal/api/mint/harvest/:recordType',
  'webservice/RecordController',
  'legacyHarvest',
  {
    params: recordTypeParams,
    query: legacyRecordUpdateQuery,
    body: { content: { 'application/json': { schema: objectField({}, [], 'Legacy harvest payload', true) } } },
    legacyParamFallbacks: {
      merge: recordsBodyFallback,
    },
  },
  {
    tags: ['Records'],
    summary: 'Legacy harvest record metadata',
    responses: { 200: responseField(arrayField(apiHarvestResponseSchema), 'Harvest results') },
  }
);

export const updateObjectMetaRoute = apiRoute(
  'put',
  '/:branding/:portal/api/records/objectmetadata/:oid',
  'webservice/RecordController',
  'updateObjectMeta',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'Object metadata payload', true) } },
    },
  },
  {
    tags: ['Records'],
    summary: 'Update object metadata',
    responses: {
      200: recordResponseWithTag(recordSaveSuccessResponseSchema, 'Object metadata updated'),
      400: recordResponseWithTag(recordSaveFailureResponseSchema, 'Invalid request or record validation failure'),
      403: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record authorization failure'),
      ...recordConcurrencyFailureResponses,
      500: recordResponseWithTag(recordSaveFailureResponseSchema, 'Legacy or system save failure'),
    },
  }
);

export const getMetaRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/metadata/:oid',
  'webservice/RecordController',
  'getMeta',
  { params: oidParams },
  {
    tags: ['Records'],
    summary: 'Get record metadata',
    responses: {
      200: recordResponseWithTagAndSchemaDiscovery(recordMetadataReadResponseSchema, 'Record metadata'),
      403: responseField(apiErrorResponseSchema, 'Record view authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Record not found in the active brand'),
      500: responseField(apiErrorResponseSchema, 'Internal server error'),
    },
  }
);

export const getRecordAuditRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/audit/:oid',
  'webservice/RecordController',
  'getRecordAudit',
  {
    params: oidParams,
    query: recordAuditQuery,
    legacyParamFallbacks: recordAuditLegacyFallbacks,
  },
  {
    tags: ['Records'],
    summary: 'Get record audit',
    responses: { 200: responseField(listApiResponseSchema(recordAuditEntrySchema), 'Record audit list') },
  }
);

export const listRecordsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/list',
  'webservice/RecordController',
  'listRecords',
  {
    query: recordListQuery,
    legacyParamFallbacks: recordListLegacyFallbacks,
  },
  {
    tags: ['Records'],
    summary: 'List records',
    responses: { 200: responseField(listApiResponseSchema(recordListItemSchema), 'Record list') },
  }
);

export const listDeletedRecordsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/deletedrecords/list',
  'webservice/RecordController',
  'listDeletedRecords',
  {
    query: recordListQuery,
    legacyParamFallbacks: recordListLegacyFallbacks,
  },
  {
    tags: ['Records'],
    summary: 'List deleted records',
    responses: { 200: responseField(listApiResponseSchema(deletedRecordListItemSchema), 'Deleted record list') },
  }
);

export const getDeletedRecordRoute = apiRoute(
  'get',
  '/:branding/:portal/api/deletedrecords/:oid',
  'webservice/RecordController',
  'getDeletedRecord',
  { params: oidParams },
  {
    tags: ['Records'],
    summary: 'Get deleted record metadata and lifecycle state',
    responses: {
      200: recordResponseWithTag(recordMetadataReadResponseSchema, 'Deleted record metadata'),
      403: responseField(apiErrorResponseSchema, 'Record view authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Deleted record not found in the active brand'),
      500: responseField(apiErrorResponseSchema, 'Internal server error'),
    },
  }
);

export const restoreRecordRoute = apiRoute(
  'put',
  '/:branding/:portal/api/deletedrecords/:oid',
  'webservice/RecordController',
  'restoreRecord',
  { params: oidParams, headers: recordMutationHeaders },
  {
    tags: ['Records'],
    summary: 'Restore deleted record',
    responses: recordLifecycleMutationResponses,
  }
);

export const destroyDeletedRecordRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/deletedrecords/:oid',
  'webservice/RecordController',
  'destroyDeletedRecord',
  { params: oidParams, headers: recordMutationHeaders },
  {
    tags: ['Records'],
    summary: 'Destroy deleted record',
    responses: recordLifecycleMutationResponses,
  }
);

export const getObjectMetaRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/objectmetadata/:oid',
  'webservice/RecordController',
  'getObjectMeta',
  { params: oidParams },
  {
    tags: ['Records'],
    summary: 'Get object metadata',
    responses: {
      200: recordResponseWithTag(objectMetadataReadResponseSchema, 'Object metadata'),
      403: responseField(apiErrorResponseSchema, 'Record view authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Record not found in the active brand'),
      500: responseField(apiErrorResponseSchema, 'Internal server error'),
    },
  }
);

export const deleteRecordRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/records/metadata/:oid',
  'webservice/RecordController',
  'deleteRecord',
  { params: oidParams, query: recordDeleteQuery, headers: recordMutationHeaders },
  {
    tags: ['Records'],
    summary: 'Delete record metadata',
    responses: recordLifecycleMutationResponses,
  }
);

export const addUserEditRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/permissions/edit/:oid',
  'webservice/RecordController',
  'addUserEdit',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField(
            { users: arrayField(stringField()), pendingUsers: arrayField(stringField()) },
            [],
            'Permissions payload',
            true
          ),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Add edit permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const removeUserEditRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/records/permissions/edit/:oid',
  'webservice/RecordController',
  'removeUserEdit',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField(
            { users: arrayField(stringField()), pendingUsers: arrayField(stringField()) },
            [],
            'Permissions payload',
            true
          ),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Remove edit permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const addUserViewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/permissions/view/:oid',
  'webservice/RecordController',
  'addUserView',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField(
            { users: arrayField(stringField()), pendingUsers: arrayField(stringField()) },
            [],
            'Permissions payload',
            true
          ),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Add view permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const removeUserViewRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/records/permissions/view/:oid',
  'webservice/RecordController',
  'removeUserView',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField(
            { users: arrayField(stringField()), pendingUsers: arrayField(stringField()) },
            [],
            'Permissions payload',
            true
          ),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Remove view permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const addRoleEditRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/permissions/editRole/:oid',
  'webservice/RecordController',
  'addRoleEdit',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField({ roles: arrayField(stringField()) }, [], 'Role permissions payload', true),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Add edit role permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const removeRoleEditRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/records/permissions/editRole/:oid',
  'webservice/RecordController',
  'removeRoleEdit',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField({ roles: arrayField(stringField()) }, [], 'Role permissions payload', true),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Remove edit role permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const addRoleViewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/permissions/viewRole/:oid',
  'webservice/RecordController',
  'addRoleView',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField({ roles: arrayField(stringField()) }, [], 'Role permissions payload', true),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Add view role permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const removeRoleViewRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/records/permissions/viewRole/:oid',
  'webservice/RecordController',
  'removeRoleView',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: {
      content: {
        'application/json': {
          schema: objectField({ roles: arrayField(stringField()) }, [], 'Role permissions payload', true),
        },
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Remove view role permissions',
    responses: recordPermissionMutationResponses,
  }
);

export const getPermissionsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/permissions/:oid',
  'webservice/RecordController',
  'getPermissions',
  { params: oidParams },
  {
    tags: ['Records'],
    summary: 'Get record permissions',
    responses: {
      200: recordResponseWithTag(recordPermissionsReadResponseSchema, 'Record permissions'),
      403: responseField(apiErrorResponseSchema, 'Record view authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Record not found in the active brand'),
      500: responseField(apiErrorResponseSchema, 'Internal server error'),
    },
  }
);

export const addDataStreamsRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/datastreams/:oid',
  'webservice/RecordController',
  'addDataStreams',
  {
    params: oidParams,
    headers: recordMutationHeaders,
    body: { content: { 'multipart/form-data': { schema: datastreamUploadBody } } },
    files: {
      attachmentFields: {
        required: true,
        multiple: true,
        maxBytes: 104857600,
        description: 'Datastream files',
      },
    },
  },
  {
    tags: ['Records'],
    summary: 'Upload record datastreams',
    responses: {
      200: recordResponseWithTag(datastreamUploadResponseSchema, 'Datastreams uploaded'),
      400: recordResponseWithTag(recordSaveFailureResponseSchema, 'Invalid upload or concurrency request'),
      403: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record edit authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Record not found in the active brand'),
      ...recordConcurrencyFailureResponses,
      500: recordResponseWithTag(recordSaveFailureResponseSchema, 'Upload or persistence failure'),
    },
  }
);

export const getDataStreamRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/datastreams/:oid/:datastreamId',
  'webservice/RecordController',
  'getDataStream',
  {
    params: datastreamParams,
    query: recordDownloadQuery,
    legacyParamFallbacks: recordDownloadLegacyFallbacks,
  },
  {
    tags: ['Records'],
    summary: 'Download datastream',
    responses: {
      200: {
        description: 'Datastream file download',
        headers: {
          'Content-Disposition': stringField('Attachment filename'),
        },
        content: {
          'application/octet-stream': {
            schema: binaryField('Datastream file contents'),
          },
        },
      },
      403: responseField(apiErrorResponseSchema, 'Record view authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Record or datastream not found in the active brand'),
    },
  }
);

export const listDatastreamsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/records/datastreams/:oid',
  'webservice/RecordController',
  'listDatastreams',
  { params: oidParams },
  {
    tags: ['Records'],
    summary: 'List datastreams',
    responses: {
      200: responseField(listApiResponseSchema(datastreamSummarySchema), 'Datastream list'),
      403: responseField(apiErrorResponseSchema, 'Record view authorization failure'),
      404: responseField(apiErrorResponseSchema, 'Record not found in the active brand'),
    },
  }
);

export const transitionWorkflowRoute = apiRoute(
  'post',
  '/:branding/:portal/api/records/workflow/step/:targetStep/:oid',
  'webservice/RecordController',
  'transitionWorkflow',
  {
    params: objectField({ targetStep: stringField(), oid: stringField() }, ['targetStep', 'oid']),
    query: recordOperationQuery,
    headers: recordMutationWithSchemaHeaders,
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'Workflow transition payload', true) } },
    },
  },
  {
    tags: ['Records'],
    summary: 'Transition workflow step',
    responses: {
      200: recordResponseWithTag(recordSaveSuccessResponseSchema, 'Workflow transition complete'),
      400: recordResponseWithTag(recordSaveFailureResponseSchema, 'Invalid request or record validation failure'),
      403: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record or operation authorization failure'),
      ...recordConcurrencyFailureResponses,
      500: recordResponseWithTag(recordSaveFailureResponseSchema, 'Legacy or system save failure'),
    },
  }
);

export const recordApiRoutes = [
  createRecordRoute,
  updateMetaRoute,
  harvestRoute,
  legacyHarvestRoute,
  updateObjectMetaRoute,
  getMetaRoute,
  getRecordAuditRoute,
  listRecordsRoute,
  listDeletedRecordsRoute,
  getDeletedRecordRoute,
  restoreRecordRoute,
  destroyDeletedRecordRoute,
  getObjectMetaRoute,
  deleteRecordRoute,
  addUserEditRoute,
  removeUserEditRoute,
  addUserViewRoute,
  removeUserViewRoute,
  addRoleEditRoute,
  removeRoleEditRoute,
  addRoleViewRoute,
  removeRoleViewRoute,
  getPermissionsRoute,
  addDataStreamsRoute,
  getDataStreamRoute,
  listDatastreamsRoute,
  transitionWorkflowRoute,
];

// Record schemas

export const resolveCreateRecordSchemaRoute = apiRoute(
  'get',
  RECORD_SCHEMA_CREATE_ROUTE_PATH,
  'webservice/RecordSchemaController',
  'create',
  {
    params: createRecordSchemaParams,
    query: recordOperationQuery,
    headers: recordSchemaRequestHeaders,
  },
  {
    tags: ['Record Schemas'],
    summary: 'Resolve a create record schema',
    operationId: 'resolveCreateRecordSchema',
    includeDefaultResponses: false,
    security: recordSchemaSecurity,
    responses: {
      200: schemaResponse('Caller-effective create metadata schema', recordSchemaCanonicalResponseHeaders),
      304: notModifiedResponse(recordSchemaCanonicalResponseHeaders),
      ...recordSchemaProblemResponses,
    },
  }
);

export const resolveUpdateRecordSchemaRoute = apiRoute(
  'get',
  RECORD_SCHEMA_UPDATE_ROUTE_PATH,
  'webservice/RecordSchemaController',
  'update',
  {
    params: updateRecordSchemaParams,
    query: recordOperationQuery,
    headers: recordSchemaRequestHeaders,
  },
  {
    tags: ['Record Schemas'],
    summary: 'Resolve an update record schema',
    operationId: 'resolveUpdateRecordSchema',
    includeDefaultResponses: false,
    security: recordSchemaSecurity,
    responses: {
      200: schemaResponse('Caller-effective partial-update metadata schema', recordSchemaCanonicalResponseHeaders),
      304: notModifiedResponse(recordSchemaCanonicalResponseHeaders),
      ...recordSchemaProblemResponses,
    },
  }
);

export const getImmutableRecordSchemaRoute = apiRoute(
  'get',
  RECORD_SCHEMA_IMMUTABLE_ROUTE_PATH,
  'webservice/RecordSchemaController',
  'immutable',
  {
    params: immutableRecordSchemaParams,
    headers: recordSchemaRequestHeaders,
  },
  {
    tags: ['Record Schemas'],
    summary: 'Get an immutable record schema',
    operationId: 'getImmutableRecordSchema',
    includeDefaultResponses: false,
    security: recordSchemaSecurity,
    responses: {
      200: schemaResponse('Authorized immutable record schema', recordSchemaResponseHeaders),
      304: notModifiedResponse(recordSchemaResponseHeaders),
      ...recordSchemaProblemResponses,
    },
  }
);

export const recordSchemaApiRoutes = [
  resolveCreateRecordSchemaRoute,
  resolveUpdateRecordSchemaRoute,
  getImmutableRecordSchemaRoute,
];

// Record types

const recordtypesBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const recordtypesInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');

export const getRecordTypeRoute = apiRoute(
  'get',
  '/:branding/:portal/api/recordtypes/get',
  'webservice/RecordTypeController',
  'getRecordType',
  { query: objectField({ name: stringField() }, ['name']) },
  {
    tags: ['RecordTypes'],
    summary: 'Get record type',
    responses: {
      200: responseField(recordTypeSchema, 'Record type'),
      400: recordtypesBadRequestResponse,
      500: recordtypesInternalServerErrorResponse,
    },
  }
);

export const listRecordTypesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/recordtypes',
  'webservice/RecordTypeController',
  'listRecordTypes',
  {},
  {
    tags: ['RecordTypes'],
    summary: 'List record types',
    responses: {
      200: responseField(listApiResponseSchema(recordTypeSchema), 'List record types'),
      400: recordtypesBadRequestResponse,
      500: recordtypesInternalServerErrorResponse,
    },
  }
);

export const recordTypeApiRoutes = [getRecordTypeRoute, listRecordTypesRoute];

// Users and roles

const userRoleSelectionSchema = z.union([
  stringField('Role name'),
  objectField({ name: stringField('Role name') }, ['name'], 'Role reference', true),
]);

export const listUsersRoute = apiRoute(
  'get',
  '/:branding/:portal/api/users',
  'webservice/UserManagementController',
  'listUsers',
  { query: userSearchQuery },
  {
    tags: ['Users'],
    summary: 'List users',
    responses: { 200: responseField(listApiResponseSchema(userRecordSchema), 'List of users') },
  }
);

export const findUserRoute = apiRoute(
  'get',
  '/:branding/:portal/api/users/find',
  'webservice/UserManagementController',
  'getUser',
  { query: objectField({ searchBy: stringField(), query: stringField() }, ['searchBy', 'query']) },
  {
    tags: ['Users'],
    summary: 'Find user',
    responses: { 200: responseField(userRecordSchema, 'User details') },
  }
);

export const getUserRoute = apiRoute(
  'get',
  '/:branding/:portal/api/users/get',
  'webservice/UserManagementController',
  'getUser',
  { query: objectField({ searchBy: stringField(), query: stringField() }, ['searchBy', 'query']) },
  {
    tags: ['Users'],
    summary: 'Get user',
    responses: { 200: responseField(userRecordSchema, 'User details') },
  }
);

export const searchLinkCandidatesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/users/link/candidates',
  'webservice/UserManagementController',
  'searchLinkCandidates',
  { query: objectField({ query: stringField(), primaryUserId: stringField() }, ['query', 'primaryUserId']) },
  {
    tags: ['Users'],
    summary: 'Search user link candidates',
    responses: { 200: responseField(arrayField(linkedUserSummarySchema), 'Link candidates') },
  }
);

export const getUserLinksRoute = apiRoute(
  'get',
  '/:branding/:portal/api/users/:id/links',
  'webservice/UserManagementController',
  'getUserLinks',
  { params: idParams },
  {
    tags: ['Users'],
    summary: 'Get linked accounts',
    responses: { 200: responseField(userLinkResponseSchema, 'Linked accounts') },
  }
);

export const getUserAuditRoute = apiRoute(
  'get',
  '/:branding/:portal/api/users/:id/audit',
  'webservice/UserManagementController',
  'getUserAudit',
  { params: idParams },
  {
    tags: ['Users'],
    summary: 'Get user audit',
    responses: { 200: responseField(userAuditResponseSchema, 'User audit') },
  }
);

export const linkAccountsRoute = apiRoute(
  'post',
  '/:branding/:portal/api/users/link',
  'webservice/UserManagementController',
  'linkAccounts',
  {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField({ primaryUserId: stringField(), secondaryUserId: stringField() }, [
            'primaryUserId',
            'secondaryUserId',
          ]),
        },
      },
    },
  },
  {
    tags: ['Users'],
    summary: 'Link accounts',
    responses: { 200: responseField(userLinkResponseSchema, 'Linked accounts updated') },
  }
);

export const createUserRoute = apiRoute(
  'put',
  '/:branding/:portal/api/users',
  'webservice/UserManagementController',
  'createUser',
  {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField(
            {
              username: stringField(),
              name: stringField(),
              email: stringField(),
              password: stringField(),
              roles: arrayField(userRoleSelectionSchema),
            },
            ['username', 'name', 'password']
          ),
        },
      },
    },
  },
  {
    tags: ['Users'],
    summary: 'Create user',
    responses: { 201: responseField(createUserApiResponseSchema, 'User created') },
  }
);

export const updateUserRoute = apiRoute(
  'post',
  '/:branding/:portal/api/users',
  'webservice/UserManagementController',
  'updateUser',
  {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField(
            {
              id: stringField(),
              username: stringField(),
              name: stringField(),
              email: stringField(),
              password: stringField(),
              roles: arrayField(userRoleSelectionSchema),
            },
            ['id', 'name', 'email', 'password']
          ),
        },
      },
    },
  },
  {
    tags: ['Users'],
    summary: 'Update user',
    responses: { 201: responseField(createUserApiResponseSchema, 'User updated') },
  }
);

export const disableUserRoute = apiRoute(
  'post',
  '/:branding/:portal/api/users/:id/disable',
  'webservice/UserManagementController',
  'disableUser',
  { params: idParams },
  {
    tags: ['Users'],
    summary: 'Disable user',
    responses: { 200: responseField(statusMessageResponseSchema, 'User disabled') },
  }
);

export const enableUserRoute = apiRoute(
  'post',
  '/:branding/:portal/api/users/:id/enable',
  'webservice/UserManagementController',
  'enableUser',
  { params: idParams },
  {
    tags: ['Users'],
    summary: 'Enable user',
    responses: { 200: responseField(statusMessageResponseSchema, 'User enabled') },
  }
);

export const generateAPITokenRoute = apiRoute(
  'post',
  '/:branding/:portal/api/users/token/generate',
  'webservice/UserManagementController',
  'generateAPIToken',
  { query: objectField({ id: stringField() }, ['id']) },
  {
    tags: ['Users'],
    summary: 'Generate API token',
    responses: { 200: responseField(userApiTokenApiResponseSchema, 'API token generated') },
  }
);

export const revokeAPITokenRoute = apiRoute(
  'post',
  '/:branding/:portal/api/users/token/revoke',
  'webservice/UserManagementController',
  'revokeAPIToken',
  { query: objectField({ id: stringField() }, ['id']) },
  {
    tags: ['Users'],
    summary: 'Revoke API token',
    responses: { 200: responseField(userApiTokenApiResponseSchema, 'API token revoked') },
  }
);

export const listSystemRolesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/roles',
  'webservice/UserManagementController',
  'listSystemRoles',
  {},
  {
    tags: ['Users'],
    summary: 'List roles',
    responses: { 200: responseField(listApiResponseSchema(roleSummarySchema), 'Role list') },
  }
);

export const createSystemRoleRoute = apiRoute(
  'post',
  '/:branding/:portal/api/roles/:roleName',
  'webservice/UserManagementController',
  'createSystemRole',
  {
    params: objectField({ roleName: stringField() }, ['roleName']),
    body: { required: true, content: { 'application/json': { schema: objectField({}, [], 'Role payload', true) } } },
  },
  {
    tags: ['Users'],
    summary: 'Create system role',
    responses: { 200: responseField(apiActionResponseSchema, 'Role created') },
  }
);

export const userApiRoutes = [
  listUsersRoute,
  findUserRoute,
  getUserRoute,
  searchLinkCandidatesRoute,
  getUserLinksRoute,
  getUserAuditRoute,
  linkAccountsRoute,
  createUserRoute,
  updateUserRoute,
  disableUserRoute,
  enableUserRoute,
  generateAPITokenRoute,
  revokeAPITokenRoute,
  listSystemRolesRoute,
  createSystemRoleRoute,
];

// Forms

const formsBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const formsInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');
const formNotFoundResponse = responseField(apiErrorResponseSchema, 'Form not found');

export const getFormRoute = apiRoute(
  'get',
  '/:branding/:portal/api/forms/get',
  'webservice/FormManagementController',
  'getForm',
  {
    query: objectField(
      {
        name: stringField(),
        editable: stringField(),
        oid: stringField('Optional record OID used to resolve current workflow and brand context'),
        recordType: stringField('Optional record type used for new-record operation discovery'),
        targetStep: stringField('Optional actor-authorized workflow target used to narrow operation discovery'),
      },
      ['name']
    ),
  },
  {
    tags: ['Forms'],
    summary: 'Get form definition',
    responses: {
      200: responseField(formSchema, 'Form definition'),
      400: formsBadRequestResponse,
      404: formNotFoundResponse,
      500: formsInternalServerErrorResponse,
    },
  }
);

export const listFormsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/forms',
  'webservice/FormManagementController',
  'listForms',
  {},
  {
    tags: ['Forms'],
    summary: 'List forms',
    responses: {
      200: responseField(listApiResponseSchema(formSchema), 'Form list'),
      400: formsBadRequestResponse,
      500: formsInternalServerErrorResponse,
    },
  }
);

export const formApiRoutes = [getFormRoute, listFormsRoute];

// Application configuration

const appconfigBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const appconfigInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');

export const getAppConfigByIdRoute = apiRoute(
  'get',
  '/:branding/:portal/api/appconfig/:appConfigId',
  'webservice/AppConfigController',
  'getAppConfig',
  { params: objectField({ appConfigId: stringField() }, ['appConfigId']) },
  {
    tags: ['AppConfig'],
    summary: 'Get app config',
    responses: {
      200: {
        ...responseField(appConfigValueSchema, 'App config'),
        headers: {
          'X-ReDBox-Config-Source': stringField(
            'override when the active brand has a persisted override; otherwise default'
          ),
        },
      },
      400: appconfigBadRequestResponse,
      500: appconfigInternalServerErrorResponse,
    },
  }
);

export const saveAppConfigByIdRoute = apiRoute(
  'post',
  '/:branding/:portal/api/appconfig/:appConfigId',
  'webservice/AppConfigController',
  'saveAppConfig',
  {
    params: objectField({ appConfigId: stringField() }, ['appConfigId']),
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'App config payload', true) } },
    },
  },
  {
    tags: ['AppConfig'],
    summary: 'Save app config',
    responses: {
      200: responseField(appConfigValueSchema, 'App config saved'),
      400: appconfigBadRequestResponse,
      500: appconfigInternalServerErrorResponse,
    },
  }
);

export const resetAppConfigByIdRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/appconfig/:appConfigId',
  'webservice/AppConfigController',
  'resetAppConfig',
  { params: objectField({ appConfigId: stringField() }, ['appConfigId']) },
  {
    tags: ['AppConfig'],
    summary: 'Reset app config to its configured defaults',
    description: 'Removes only the active brand’s persisted override. Repeated resets are idempotent.',
    responses: {
      200: {
        ...responseField(appConfigValueSchema, 'Resolved default configuration'),
        headers: {
          'X-ReDBox-Config-Source': stringField('default after the persisted override is removed'),
        },
      },
      400: appconfigBadRequestResponse,
      500: appconfigInternalServerErrorResponse,
    },
  }
);

export const appConfigApiRoutes = [getAppConfigByIdRoute, saveAppConfigByIdRoute, resetAppConfigByIdRoute];

// Administration

const adminBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const adminInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');

export const refreshCachedResourcesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/admin/refreshCachedResources',
  'webservice/AdminController',
  'refreshCachedResources',
  {},
  {
    tags: ['Admin'],
    summary: 'Refresh cached resources',
    responses: {
      200: responseField(apiActionResponseSchema, 'Cached resources refreshed'),
      400: adminBadRequestResponse,
      500: adminInternalServerErrorResponse,
    },
  }
);

export const setAppConfigRoute = apiRoute(
  'post',
  '/:branding/:portal/api/admin/config/:configKey',
  'webservice/AdminController',
  'setAppConfig',
  {
    params: objectField({ configKey: stringField() }, ['configKey']),
    body: { required: true, content: { 'application/json': { schema: objectField({}, [], 'Config payload', true) } } },
  },
  {
    tags: ['Admin'],
    summary: 'Set app config',
    responses: {
      200: responseField(apiActionResponseSchema, 'App config updated'),
      400: adminBadRequestResponse,
      500: adminInternalServerErrorResponse,
    },
  }
);

export const getAppConfigByKeyRoute = apiRoute(
  'get',
  '/:branding/:portal/api/admin/config/:configKey',
  'webservice/AdminController',
  'getAppConfig',
  { params: objectField({ configKey: stringField() }, ['configKey']) },
  {
    tags: ['Admin'],
    summary: 'Get app config by key',
    responses: {
      200: responseField(appConfigValueSchema, 'App config value'),
      400: adminBadRequestResponse,
      500: adminInternalServerErrorResponse,
    },
  }
);

export const listAppConfigsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/admin/config',
  'webservice/AdminController',
  'getAppConfig',
  {},
  {
    tags: ['Admin'],
    summary: 'List app configs',
    responses: {
      200: responseField(appConfigValueSchema, 'App config list'),
      400: adminBadRequestResponse,
      500: adminInternalServerErrorResponse,
    },
  }
);
export const adminApiRoutes = [
  refreshCachedResourcesRoute,
  setAppConfigRoute,
  getAppConfigByKeyRoute,
  listAppConfigsRoute,
];

// Dashboard configuration

export const listDashboardConfigTargetsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/dashboard-config/targets',
  controller,
  'listTargets',
  {},
  {
    tags,
    summary: 'List dashboard targets',
    description:
      'Workflow stages (including hidden stages, flagged) and dashboard-view steps that own independent dashboard settings in this brand.',
    responses: { 200: dataResponse('Targets and catalogue fingerprint') },
  }
);

export const getWorkflowDashboardConfigRoute = apiRoute(
  'get',
  '/:branding/:portal/api/dashboard-config/workflows/:recordType/:stage',
  controller,
  'getWorkflowTarget',
  { params: workflowParams },
  {
    tags,
    summary: 'Get workflow stage dashboard settings',
    description: `Complete settings and brand revision. ${errorsDescription}`,
    responses: { 200: dataResponse('{ target, settings, revision, schemaVersion, hidden }') },
  }
);

export const saveWorkflowDashboardConfigRoute = apiRoute(
  'put',
  '/:branding/:portal/api/dashboard-config/workflows/:recordType/:stage',
  controller,
  'saveWorkflowTarget',
  { params: workflowParams, body: jsonBody(saveBody) },
  {
    tags,
    summary: 'Replace workflow stage dashboard settings',
    description: `Revision-checked replacement of the complete settings. ${errorsDescription}`,
    responses: { 200: dataResponse('Saved settings and new revision') },
  }
);

export const getViewDashboardConfigRoute = apiRoute(
  'get',
  '/:branding/:portal/api/dashboard-config/views/:view/:step',
  controller,
  'getViewTarget',
  { params: viewParams },
  {
    tags,
    summary: 'Get dashboard view step settings',
    description: `Complete settings and brand revision. ${errorsDescription}`,
    responses: { 200: dataResponse('{ target, settings, revision, schemaVersion, hidden }') },
  }
);

export const saveViewDashboardConfigRoute = apiRoute(
  'put',
  '/:branding/:portal/api/dashboard-config/views/:view/:step',
  controller,
  'saveViewTarget',
  { params: viewParams, body: jsonBody(saveBody) },
  {
    tags,
    summary: 'Replace dashboard view step settings',
    description: `Revision-checked replacement of the complete settings. ${errorsDescription}`,
    responses: { 200: dataResponse('Saved settings and new revision') },
  }
);

export const validateDashboardConfigRoute = apiRoute(
  'post',
  '/:branding/:portal/api/dashboard-config/validate',
  controller,
  'validateSettings',
  {
    body: jsonBody(
      objectField(
        { target: targetField, expectedRevision: integerField('Base revision'), settings: settingsField },
        ['target', 'expectedRevision', 'settings'],
        'Proposed settings'
      )
    ),
  },
  {
    tags,
    summary: 'Validate proposed dashboard settings',
    description: `Read-only. Returns errors, warnings and a validation fingerprint used to acknowledge warnings on save. ${errorsDescription}`,
    responses: { 200: dataResponse('{ target, expectedRevision, errors, warnings, validationFingerprint }') },
  }
);

export const previewDashboardConfigCopyRoute = apiRoute(
  'post',
  '/:branding/:portal/api/dashboard-config/copy/preview',
  controller,
  'previewCopy',
  { body: jsonBody(copyBody) },
  {
    tags,
    summary: 'Preview copying saved settings to other targets',
    description: `Read-only. Calculates the resulting settings for every destination, readable differences and findings. ${errorsDescription}`,
    responses: {
      200: dataResponse(
        '{ expectedRevision, previewFingerprint, source, destinations, groups, changes, errors, warnings }'
      ),
    },
  }
);

export const applyDashboardConfigCopyRoute = apiRoute(
  'post',
  '/:branding/:portal/api/dashboard-config/copy/apply',
  controller,
  'applyCopy',
  { body: jsonBody(applyBody) },
  {
    tags,
    summary: 'Apply a reviewed copy',
    description: `Recomputes the preview and updates every destination in one atomic write, or none. ${errorsDescription}`,
    responses: { 200: dataResponse('{ updated, revision, destinations }') },
  }
);

export const getWorkflowDashboardFieldsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/dashboard-config/workflows/:recordType/:stage/fields',
  controller,
  'getWorkflowFields',
  { params: workflowParams },
  {
    tags,
    summary: 'Record fields available to a workflow stage dashboard',
    description:
      "Field paths from the stage's record JSON schema, as seen by the caller, plus ReDBox-maintained fields. `status` is complete, partial or unavailable; an unavailable schema never blocks editing.",
    responses: { 200: dataResponse('{ status, reason?, recordType, workflowStage, fields, openPrefixes }') },
  }
);

export const getViewDashboardFieldsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/dashboard-config/views/:view/:step/fields',
  controller,
  'getViewFields',
  { params: viewParams },
  {
    tags,
    summary: 'Record fields available to a dashboard view step',
    description: "As for workflow stages, using the view step's source record type and stage.",
    responses: { 200: dataResponse('{ status, reason?, recordType, workflowStage, fields, openPrefixes }') },
  }
);

export const dashboardConfigMigrationPreflightRoute = apiRoute(
  'get',
  '/:branding/:portal/api/dashboard-config/migration/preflight',
  controller,
  'migrationPreflight',
  {},
  {
    tags,
    summary: 'Legacy dashboard migration preflight',
    description:
      'Read-only report for the brand in the route, showing how its v5.0.1 dashboard profiles, overrides and tables convert to independent settings. Includes the input fingerprint and findings that need resolution.',
    responses: { 200: dataResponse('{ reports }') },
  }
);
const retired = (method: 'get' | 'put' | 'post' | 'delete', path: string, summary: string, request = {}) =>
  apiRoute(method, `/:branding/:portal/api/dashboard-config${path}`, controller, 'retiredOperation', request, {
    tags,
    summary: `${summary} (retired)`,
    description: retiredDescription,
    responses: {
      410: responseField(
        objectField({ errors: anyField('Retirement error') }, ['errors'], 'Operation retired', true),
        'Operation retired'
      ),
    },
  });

export const retiredDashboardConfigRoutes = [
  retired('get', '/info', 'Get dashboard configuration info'),
  retired('get', '/defaults', 'Get dashboard configuration defaults'),
  retired('get', '/overrides', 'Get dashboard configuration overrides'),
  retired('put', '/overrides', 'Save dashboard configuration overrides'),
  retired('get', '/merged/:recordType/:workflowStage', 'Get merged dashboard configuration'),
  retired('put', '/merged/:recordType/:workflowStage', 'Save workflow state dashboard configuration'),
  retired('get', '/merged-view/:viewName/:stepName', 'Get merged dashboard view configuration'),
  retired('put', '/merged-view/:viewName/:stepName', 'Save dashboard view step configuration'),
  retired('get', '/merged-type/:dashboardType', 'Get merged dashboard type format rules'),
];

export const dashboardConfigApiRoutes = [
  listDashboardConfigTargetsRoute,
  getWorkflowDashboardConfigRoute,
  saveWorkflowDashboardConfigRoute,
  getViewDashboardConfigRoute,
  saveViewDashboardConfigRoute,
  validateDashboardConfigRoute,
  previewDashboardConfigCopyRoute,
  applyDashboardConfigCopyRoute,
  getWorkflowDashboardFieldsRoute,
  getViewDashboardFieldsRoute,
  dashboardConfigMigrationPreflightRoute,
  ...retiredDashboardConfigRoutes,
];

// Translations

const translationKeyTailDescription = 'Translation key path tail; may include slash-delimited segments.';

const translationParams = objectField(
  {
    locale: stringField(),
    namespace: stringField(),
    key: stringField(translationKeyTailDescription),
  },
  ['locale', 'namespace', 'key']
);

const bundleParams = objectField({ locale: stringField(), namespace: stringField() }, ['locale', 'namespace']);

export const listEntriesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/i18n/entries',
  'webservice/TranslationController',
  'listEntries',
  { query: objectField({ locale: stringField(), namespace: stringField(), keyPrefix: stringField() }) },
  {
    tags: ['Translation'],
    summary: 'List translation entries',
    responses: { 200: responseField(arrayField(translationEntrySchema), 'Translation entries') },
  }
);

export const getEntryRoute = apiRoute(
  'get',
  '/:branding/:portal/api/i18n/entries/:locale/:namespace/:key*',
  'webservice/TranslationController',
  'getEntry',
  { params: translationParams },
  {
    tags: ['Translation'],
    summary: 'Get translation entry',
    description: translationKeyTailDescription,
    responses: { 200: responseField(translationEntrySchema, 'Translation entry') },
  }
);

export const setEntryRoute = apiRoute(
  'post',
  '/:branding/:portal/api/i18n/entries/:locale/:namespace/:key*',
  'webservice/TranslationController',
  'setEntry',
  {
    params: translationParams,
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField({ value: stringField(), category: stringField(), description: stringField() }, ['value']),
        },
      },
    },
  },
  {
    tags: ['Translation'],
    summary: 'Set translation entry',
    description: translationKeyTailDescription,
    responses: { 200: responseField(translationEntrySchema, 'Translation entry saved') },
  }
);

export const deleteEntryRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/i18n/entries/:locale/:namespace/:key*',
  'webservice/TranslationController',
  'deleteEntry',
  { params: translationParams },
  {
    tags: ['Translation'],
    summary: 'Delete translation entry',
    description: translationKeyTailDescription,
    responses: { 200: responseField(apiActionResponseSchema, 'Translation entry deleted') },
  }
);

export const getBundleRoute = apiRoute(
  'get',
  '/:branding/:portal/api/i18n/bundles/:locale/:namespace',
  'webservice/TranslationController',
  'getBundle',
  { params: bundleParams },
  {
    tags: ['Translation'],
    summary: 'Get translation bundle',
    responses: { 200: responseField(translationBundleSchema, 'Translation bundle') },
  }
);

export const setBundleRoute = apiRoute(
  'post',
  '/:branding/:portal/api/i18n/bundles/:locale/:namespace',
  'webservice/TranslationController',
  'setBundle',
  {
    params: bundleParams,
    query: objectField({
      splitToEntries: booleanField(),
      overwriteEntries: booleanField(),
    }),
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField(
            {
              data: objectField({}, [], 'Bundle payload', true),
              splitToEntries: booleanField(),
              overwriteEntries: booleanField(),
            },
            [],
            'Bundle payload',
            true
          ),
        },
      },
    },
  },
  {
    tags: ['Translation'],
    summary: 'Set translation bundle',
    responses: { 200: responseField(translationBundleSchema, 'Translation bundle saved') },
  }
);

export const translationApiRoutes = [
  listEntriesRoute,
  getEntryRoute,
  setEntryRoute,
  deleteEntryRoute,
  getBundleRoute,
  setBundleRoute,
];

// Search

export const searchRecordsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/search',
  'webservice/SearchController',
  'search',
  {
    query: recordSearchQuery,
    queryExtractor: req => normalizeSearchQuery((req as unknown as { query?: unknown }).query),
  },
  {
    tags: ['Search'],
    summary: 'Search records',
    responses: { 200: responseField(searchResultsSchema, 'Search results') },
  }
);

export const indexRecordRoute = apiRoute(
  'post',
  '/:branding/:portal/api/search/index',
  'webservice/SearchController',
  'index',
  { query: objectField({ oid: stringField() }, ['oid']) },
  {
    tags: ['Search'],
    summary: 'Queue record indexing',
    responses: { 200: responseField(apiObjectActionResponseSchema, 'Record indexing queued') },
  }
);

export const indexAllRecordsRoute = apiRoute(
  'post',
  '/:branding/:portal/api/search/indexAll',
  'webservice/SearchController',
  'indexAll',
  {},
  {
    tags: ['Search'],
    summary: 'Queue all records for indexing',
    responses: { 200: responseField(apiObjectActionResponseSchema, 'All record indexing queued') },
  }
);

export const removeAllIndexedRoute = apiRoute(
  'post',
  '/:branding/:portal/api/search/removeAll',
  'webservice/SearchController',
  'removeAll',
  {},
  {
    tags: ['Search'],
    summary: 'Remove all indexed records',
    responses: { 200: responseField(apiObjectActionResponseSchema, 'All indexed records removed') },
  }
);

export const searchApiRoutes = [searchRecordsRoute, indexRecordRoute, indexAllRecordsRoute, removeAllIndexedRoute];

// Named queries

const namedQueryResponse = responseField(
  objectField({ data: anyField('Named query data') }, ['data'], 'Named query response', true),
  'Named query response'
);

const namedQueryBody = objectField({}, [], 'Named query payload', true);

const nameParam = objectField(
  {
    name: stringField('Named query name'),
  },
  ['name']
);

export const listNamedQueriesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/named-query',
  'webservice/NamedQueryController',
  'listQueries',
  {},
  {
    tags: ['NamedQuery'],
    summary: 'List all named queries for the brand',
    responses: { 200: namedQueryResponse },
  }
);

export const getNamedQueryCollectionsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/named-query/collections',
  'webservice/NamedQueryController',
  'getCollections',
  {},
  {
    tags: ['NamedQuery'],
    summary: 'List the collections that may be used when defining a named query',
    responses: { 200: namedQueryResponse },
  }
);

export const getNamedQueryRoute = apiRoute(
  'get',
  '/:branding/:portal/api/named-query/:name',
  'webservice/NamedQueryController',
  'getQuery',
  { params: nameParam },
  {
    tags: ['NamedQuery'],
    summary: 'Get a named query by name',
    responses: { 200: namedQueryResponse },
  }
);

export const createNamedQueryRoute = apiRoute(
  'post',
  '/:branding/:portal/api/named-query',
  'webservice/NamedQueryController',
  'createQuery',
  {
    body: { required: true, content: { 'application/json': { schema: namedQueryBody } } },
  },
  {
    tags: ['NamedQuery'],
    summary: 'Create a new named query',
    responses: { 201: namedQueryResponse },
  }
);

export const updateNamedQueryRoute = apiRoute(
  'put',
  '/:branding/:portal/api/named-query/:name',
  'webservice/NamedQueryController',
  'updateQuery',
  {
    params: nameParam,
    body: { required: true, content: { 'application/json': { schema: namedQueryBody } } },
  },
  {
    tags: ['NamedQuery'],
    summary: 'Update an existing named query',
    responses: { 200: namedQueryResponse },
  }
);

export const deleteNamedQueryRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/named-query/:name',
  'webservice/NamedQueryController',
  'deleteQuery',
  { params: nameParam },
  {
    tags: ['NamedQuery'],
    summary: 'Delete a named query',
    responses: { 200: namedQueryResponse },
  }
);

export const namedQueryApiRoutes = [
  listNamedQueriesRoute,
  getNamedQueryCollectionsRoute,
  getNamedQueryRoute,
  createNamedQueryRoute,
  updateNamedQueryRoute,
  deleteNamedQueryRoute,
];

// Reports

const reportsBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const reportsInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');
const reportConfigBody = objectField(
  {
    name: stringField(),
    title: stringField(),
    reportSource: stringField(),
    databaseQuery: objectField({ queryName: stringField() }).nullable(),
    solrQuery: objectField({ baseQuery: stringField(), searchCore: stringField() }).nullable(),
    filter: arrayField(objectField({}, [], 'Filter object', true)).nullable(),
    columns: arrayField(
      objectField({ label: stringField(), property: stringField() }, [], 'Column object', true)
    ).nullable(),
  },
  ['name', 'title', 'reportSource'],
  'Report configuration payload',
  true
);
const reportConfigRequestBody = { required: true, content: { 'application/json': { schema: reportConfigBody } } };
const reportConfigResponse = responseField(anyField('Report configuration response'), 'Report configuration response');
const reportConfigParams = objectField({ name: stringField('Report name') }, ['name']);

export const executeNamedQueryRoute = apiRoute(
  'get',
  '/:branding/:portal/api/report/namedQuery',
  'webservice/ReportController',
  'executeNamedQuery',
  {
    query: objectField(
      { queryName: stringField(), start: stringField(), rows: stringField() },
      ['queryName'],
      'Named query parameters, including keys configured in queryParams',
      true
    ),
  },
  {
    tags: ['Reports'],
    summary: 'Execute named query report',
    description: 'Supply additional query parameters using the names configured in the named query queryParams.',
    responses: {
      200: responseField(listApiResponseSchema(namedQueryResponseRecordSchema), 'Named query results'),
      400: reportsBadRequestResponse,
      500: reportsInternalServerErrorResponse,
    },
  }
);

export const reportsApiRoutes = [executeNamedQueryRoute];

export const listReportConfigsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/report-config',
  'webservice/ReportController',
  'listConfigs',
  {},
  {
    tags: ['Reports'],
    summary: 'List report configurations',
    responses: { 200: reportConfigResponse, 500: reportsInternalServerErrorResponse },
  }
);

export const getReportConfigRoute = apiRoute(
  'get',
  '/:branding/:portal/api/report-config/:name',
  'webservice/ReportController',
  'getConfig',
  { params: reportConfigParams },
  {
    tags: ['Reports'],
    summary: 'Get report configuration',
    responses: { 200: reportConfigResponse, 400: reportsBadRequestResponse, 500: reportsInternalServerErrorResponse },
  }
);

export const createReportConfigRoute = apiRoute(
  'post',
  '/:branding/:portal/api/report-config',
  'webservice/ReportController',
  'createConfig',
  { body: reportConfigRequestBody },
  {
    tags: ['Reports'],
    summary: 'Create report configuration',
    responses: { 201: reportConfigResponse, 400: reportsBadRequestResponse, 500: reportsInternalServerErrorResponse },
  }
);

export const updateReportConfigRoute = apiRoute(
  'put',
  '/:branding/:portal/api/report-config/:name',
  'webservice/ReportController',
  'updateConfig',
  { params: reportConfigParams, body: reportConfigRequestBody },
  {
    tags: ['Reports'],
    summary: 'Update report configuration',
    responses: { 200: reportConfigResponse, 400: reportsBadRequestResponse, 500: reportsInternalServerErrorResponse },
  }
);

export const deleteReportConfigRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/report-config/:name',
  'webservice/ReportController',
  'deleteConfig',
  { params: reportConfigParams },
  {
    tags: ['Reports'],
    summary: 'Delete report configuration',
    responses: { 200: reportConfigResponse, 400: reportsBadRequestResponse, 500: reportsInternalServerErrorResponse },
  }
);

export const previewReportConfigRoute = apiRoute(
  'post',
  '/:branding/:portal/api/report-config/preview',
  'webservice/ReportController',
  'previewConfig',
  { body: reportConfigRequestBody },
  {
    tags: ['Reports'],
    summary: 'Preview report configuration',
    responses: { 200: reportConfigResponse, 400: reportsBadRequestResponse, 500: reportsInternalServerErrorResponse },
  }
);

reportsApiRoutes.push(
  listReportConfigsRoute,
  previewReportConfigRoute,
  getReportConfigRoute,
  createReportConfigRoute,
  updateReportConfigRoute,
  deleteReportConfigRoute
);

// Record export

const exportBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const exportInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');

export const downloadRecsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/export/record/download/:format',
  'webservice/ExportController',
  'downloadRecs',
  {
    params: objectField({ format: stringField() }, ['format']),
    query: objectField({ recType: stringField(), before: stringField(), after: stringField() }),
  },
  {
    tags: ['Export'],
    summary: 'Download records export',
    responses: {
      200: {
        description: 'Records export file',
        headers: {
          'Content-Disposition': stringField('Attachment filename'),
        },
        content: {
          'text/csv': { schema: binaryField('CSV export file contents') },
          'application/json': { schema: binaryField('JSON export file contents') },
        },
      },
      400: exportBadRequestResponse,
      500: exportInternalServerErrorResponse,
    },
  }
);

export const exportApiRoutes = [downloadRecsRoute];

// Harvest runs

const harvestRunsBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const harvestRunsInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');
const notFoundResponse = responseField(apiErrorResponseSchema, 'Harvest run not found');
const harvestRunsBodyFallback = ['body'] as const;

export const listHarvestRunsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/harvest-runs',
  'webservice/HarvestRunController',
  'listRuns',
  {
    query: objectField({
      status: stringField('Run status filter'),
      recordType: stringField('Record type filter'),
      sourceName: stringField('Source name filter'),
      dateFrom: stringField('Start date filter'),
      dateTo: stringField('End date filter'),
      page: stringField('Page number'),
      pageSize: stringField('Page size'),
    }),
    legacyParamFallbacks: {
      status: harvestRunsBodyFallback,
      recordType: harvestRunsBodyFallback,
      sourceName: harvestRunsBodyFallback,
      dateFrom: harvestRunsBodyFallback,
      dateTo: harvestRunsBodyFallback,
      page: harvestRunsBodyFallback,
      pageSize: harvestRunsBodyFallback,
    },
  },
  {
    tags: ['Harvest Runs'],
    summary: 'List harvest runs',
    responses: {
      200: responseField(listApiResponseSchema(harvestRunSummarySchema), 'Harvest run list'),
      400: harvestRunsBadRequestResponse,
      500: harvestRunsInternalServerErrorResponse,
    },
  }
);

export const getHarvestRunRoute = apiRoute(
  'get',
  '/:branding/:portal/api/harvest-runs/:id',
  'webservice/HarvestRunController',
  'getRun',
  {
    params: idParams,
  },
  {
    tags: ['Harvest Runs'],
    summary: 'Get harvest run detail',
    responses: {
      200: responseField(harvestRunDetailResponseSchema, 'Harvest run detail'),
      400: harvestRunsBadRequestResponse,
      404: notFoundResponse,
      500: harvestRunsInternalServerErrorResponse,
    },
  }
);

export const listHarvestRunEventsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/harvest-runs/:id/events',
  'webservice/HarvestRunController',
  'listRunEvents',
  {
    params: idParams,
    query: objectField({
      outcome: stringField('Event outcome filter'),
      operation: stringField('Event operation filter'),
      harvestId: stringField('Harvest identifier filter'),
      oid: stringField('Record oid filter'),
      page: stringField('Page number'),
      pageSize: stringField('Page size'),
    }),
    legacyParamFallbacks: {
      outcome: harvestRunsBodyFallback,
      operation: harvestRunsBodyFallback,
      harvestId: harvestRunsBodyFallback,
      oid: harvestRunsBodyFallback,
      page: harvestRunsBodyFallback,
      pageSize: harvestRunsBodyFallback,
    },
  },
  {
    tags: ['Harvest Runs'],
    summary: 'List harvest run events',
    responses: {
      200: responseField(listApiResponseSchema(harvestRunEventSchema), 'Harvest run event list'),
      400: harvestRunsBadRequestResponse,
      404: notFoundResponse,
      500: harvestRunsInternalServerErrorResponse,
    },
  }
);

export const harvestRunApiRoutes = [listHarvestRunsRoute, getHarvestRunRoute, listHarvestRunEventsRoute];

// Vocabulary

export const listVocabularyRoute = apiRoute(
  'get',
  '/:branding/:portal/api/vocabulary',
  'webservice/VocabularyController',
  'list',
  {
    query: objectField({
      q: stringField(),
      type: stringField(),
      source: stringField(),
      offset: stringField(),
      sort: stringField(),
    }),
  },
  {
    tags: ['Vocabulary'],
    summary: 'List vocabulary',
    responses: { 200: responseField(listApiResponseSchema(vocabularySchema), 'List vocabulary entries') },
  }
);

export const importVocabularyRoute = apiRoute(
  'post',
  '/:branding/:portal/api/vocabulary/import',
  'webservice/VocabularyController',
  'import',
  {
    body: {
      required: true,
      content: {
        'application/json': { schema: objectField({ rvaId: stringField(), versionId: stringField() }, ['rvaId']) },
      },
    },
  },
  {
    tags: ['Vocabulary'],
    summary: 'Import vocabulary',
    responses: { 200: responseField(vocabularySchema, 'Vocabulary imported') },
  }
);

export const getVocabularyRoute = apiRoute(
  'get',
  '/:branding/:portal/api/vocabulary/:id',
  'webservice/VocabularyController',
  'get',
  { params: idParams },
  {
    tags: ['Vocabulary'],
    summary: 'Get vocabulary',
    responses: {
      200: responseField(
        objectField({ vocabulary: vocabularySchema, entries: arrayField(vocabularyTreeNodeSchema) }, [
          'vocabulary',
          'entries',
        ]),
        'Vocabulary details'
      ),
    },
  }
);

export const createVocabularyRoute = apiRoute(
  'post',
  '/:branding/:portal/api/vocabulary',
  'webservice/VocabularyController',
  'create',
  {
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'Vocabulary payload', true) } },
    },
  },
  {
    tags: ['Vocabulary'],
    summary: 'Create vocabulary',
    responses: { 201: responseField(vocabularySchema, 'Vocabulary created') },
  }
);

export const updateVocabularyRoute = apiRoute(
  'put',
  '/:branding/:portal/api/vocabulary/:id',
  'webservice/VocabularyController',
  'update',
  {
    params: idParams,
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({}, [], 'Vocabulary payload', true) } },
    },
  },
  {
    tags: ['Vocabulary'],
    summary: 'Update vocabulary',
    responses: { 200: responseField(vocabularySchema, 'Vocabulary updated') },
  }
);

export const reorderVocabularyRoute = apiRoute(
  'put',
  '/:branding/:portal/api/vocabulary/:id/reorder',
  'webservice/VocabularyController',
  'reorder',
  {
    params: idParams,
    body: { required: true, content: { 'application/json': { schema: objectField({}, [], 'Reorder payload', true) } } },
  },
  {
    tags: ['Vocabulary'],
    summary: 'Reorder vocabulary entries',
    responses: {
      200: responseField(objectField({ updated: integerField() }, ['updated']), 'Vocabulary entries reordered'),
    },
  }
);

export const deleteVocabularyRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/vocabulary/:id',
  'webservice/VocabularyController',
  'delete',
  { params: idParams },
  {
    tags: ['Vocabulary'],
    summary: 'Delete vocabulary',
    responses: { 204: { description: 'Vocabulary deleted' } },
  }
);

export const syncVocabularyRoute = apiRoute(
  'post',
  '/:branding/:portal/api/vocabulary/:id/sync',
  'webservice/VocabularyController',
  'sync',
  {
    params: idParams,
    body: { required: true, content: { 'application/json': { schema: objectField({ versionId: stringField() }) } } },
  },
  {
    tags: ['Vocabulary'],
    summary: 'Sync vocabulary',
    responses: {
      200: responseField(
        objectField(
          {
            created: integerField(),
            updated: integerField(),
            skipped: integerField(),
            lastSyncedAt: stringField(),
          },
          ['created', 'updated', 'skipped', 'lastSyncedAt']
        ),
        'Vocabulary synchronized'
      ),
    },
  }
);

export const vocabularyApiRoutes = [
  listVocabularyRoute,
  importVocabularyRoute,
  getVocabularyRoute,
  createVocabularyRoute,
  updateVocabularyRoute,
  reorderVocabularyRoute,
  deleteVocabularyRoute,
  syncVocabularyRoute,
];

// Figshare vocabulary

export const listFigshareCataloguesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-vocabularies/catalogues',
  'webservice/FigshareVocabularyController',
  'listCatalogues',
  { query: objectField({ scope: stringField("Catalogue scope: 'public' or 'account'") }, ['scope']) },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Discover Figshare category taxonomies',
    responses: {
      200: responseField(arrayField(taxonomySummarySchema), 'Available Figshare taxonomies'),
    },
  }
);

export const listFigshareSourcesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-vocabularies/sources',
  'webservice/FigshareVocabularyController',
  'listSources',
  {
    query: objectField({
      q: stringField(),
      scope: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'List configured Figshare category sources',
    responses: { 200: responseField(listApiResponseSchema(figshareSourceSchema), 'Figshare sources') },
  }
);

export const getFigshareSourceRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-vocabularies/sources/:sourceId',
  'webservice/FigshareVocabularyController',
  'getSource',
  { params: objectField({ sourceId: stringField('Figshare source identifier') }, ['sourceId']) },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Get a Figshare category source',
    responses: { 200: responseField(figshareSourceSchema, 'Figshare source') },
  }
);

export const listFigshareSourceCategoriesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-vocabularies/sources/:sourceId/categories',
  'webservice/FigshareVocabularyController',
  'listSourceCategories',
  {
    params: objectField({ sourceId: stringField('Figshare source identifier') }, ['sourceId']),
    query: objectField({
      q: stringField(),
      includeHistorical: stringField(),
      selectableOnly: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Search the mirrored categories of a Figshare source',
    responses: { 200: responseField(listApiResponseSchema(figshareCategorySchema), 'Figshare categories') },
  }
);

export const createFigshareSourcePreviewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/figshare-vocabularies/sources/:sourceId/preview',
  'webservice/FigshareVocabularyController',
  'createSourcePreview',
  {
    params: objectField({ sourceId: stringField('Figshare source identifier') }, ['sourceId']),
    body: {
      required: false,
      content: {
        'application/json': {
          schema: objectField({
            localVocabularyId: stringField(),
            crosswalkId: stringField(),
          }),
        },
      },
    },
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Create a resynchronisation preview for an existing Figshare source',
    responses: { 201: responseField(syncPreviewSchema, 'Synchronisation preview created') },
  }
);

export const cloneFigshareSourceRoute = apiRoute(
  'post',
  '/:branding/:portal/api/figshare-vocabularies/sources/:sourceId/clone',
  'webservice/FigshareVocabularyController',
  'cloneSource',
  {
    params: objectField({ sourceId: stringField('Figshare source identifier') }, ['sourceId']),
    body: {
      required: true,
      content: {
        'application/json': { schema: objectField({ name: stringField(), slug: stringField() }, ['name']) },
      },
    },
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Create an editable local clone of a Figshare mirror',
    responses: {
      201: responseField(
        objectField({ localVocabularyId: stringField(), crosswalkId: stringField(), entries: integerField() }, [
          'localVocabularyId',
          'crosswalkId',
          'entries',
        ]),
        'Editable clone created'
      ),
    },
  }
);

export const listFigshareSyncRunsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-vocabularies/sync-runs',
  'webservice/FigshareVocabularyController',
  'listSyncRuns',
  {
    query: objectField({
      sourceId: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'List Figshare synchronisation history',
    responses: { 200: responseField(listApiResponseSchema(anyField()), 'Synchronisation runs') },
  }
);

export const createFigsharePreviewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/figshare-vocabularies/previews',
  'webservice/FigshareVocabularyController',
  'createPreview',
  { body: { required: true, content: { 'application/json': { schema: previewBodySchema } } } },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Fetch, normalise, hash, diff and propose without mutating stored vocabularies',
    responses: { 201: responseField(syncPreviewSchema, 'Synchronisation preview created') },
  }
);

export const getFigsharePreviewRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-vocabularies/previews/:runId',
  'webservice/FigshareVocabularyController',
  'getPreview',
  {
    params: objectField({ runId: stringField('Synchronisation run identifier') }, ['runId']),
    query: objectField({
      view: stringField("'proposals' or 'diff'"),
      changeClass: stringField(),
      matchType: stringField(),
      q: stringField(),
      unresolvedOnly: stringField(),
      historicalOnly: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Read a paged, filterable synchronisation preview',
    responses: { 200: responseField(pagedSyncPreviewSchema, 'Synchronisation preview') },
  }
);

export const applyFigsharePreviewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/figshare-vocabularies/previews/:runId/apply',
  'webservice/FigshareVocabularyController',
  'applyPreview',
  {
    params: objectField({ runId: stringField('Synchronisation run identifier') }, ['runId']),
    body: { required: true, content: { 'application/json': { schema: applyBodySchema } } },
  },
  {
    tags: ['Figshare Vocabulary'],
    summary: 'Apply the approved proposals from a reviewed preview',
    responses: { 200: responseField(applyResultSchema, 'Synchronisation applied') },
  }
);

export const figshareVocabularyApiRoutes = [
  listFigshareCataloguesRoute,
  listFigshareSourcesRoute,
  getFigshareSourceRoute,
  listFigshareSourceCategoriesRoute,
  createFigshareSourcePreviewRoute,
  cloneFigshareSourceRoute,
  listFigshareSyncRunsRoute,
  createFigsharePreviewRoute,
  getFigsharePreviewRoute,
  applyFigsharePreviewRoute,
];

// Figshare crosswalks

export const listFigshareCrosswalksRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-crosswalks',
  'webservice/FigshareCrosswalkController',
  'list',
  {
    query: objectField({
      q: stringField(),
      status: stringField(),
      localVocabularyId: stringField(),
      sourceId: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'List Figshare crosswalks',
    responses: { 200: responseField(listApiResponseSchema(crosswalkSchema), 'Figshare crosswalks') },
  }
);

export const createFigshareCrosswalkRoute = apiRoute(
  'post',
  '/:branding/:portal/api/figshare-crosswalks',
  'webservice/FigshareCrosswalkController',
  'create',
  {
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField({ name: stringField(), localVocabularyId: stringField(), sourceId: stringField() }, [
            'name',
            'localVocabularyId',
            'sourceId',
          ]),
        },
      },
    },
  },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Create a draft Figshare crosswalk',
    responses: { 201: responseField(crosswalkSchema, 'Crosswalk created') },
  }
);

export const getFigshareCrosswalkUsageRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-crosswalks/:id/usage',
  'webservice/FigshareCrosswalkController',
  'usage',
  { params: idParams },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'List the Figshare publishing configurations that select this crosswalk',
    responses: { 200: responseField(arrayField(usageSchema), 'Crosswalk usage') },
  }
);

export const listFigshareCrosswalkLocalEntriesRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-crosswalks/:id/local-entries',
  'webservice/FigshareCrosswalkController',
  'listLocalEntries',
  {
    params: idParams,
    query: objectField({
      q: stringField(),
      mapped: stringField("Filter by mapping state: 'mapped' or 'unmapped'"),
      revision: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Search the local vocabulary terms of a crosswalk with their target counts',
    responses: { 200: responseField(listApiResponseSchema(localEntrySchema), 'Crosswalk local entries') },
  }
);

export const listFigshareCrosswalkMappingsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-crosswalks/:id/mappings',
  'webservice/FigshareCrosswalkController',
  'listMappings',
  {
    params: idParams,
    query: objectField({
      status: stringField(),
      q: stringField(),
      revision: stringField(),
      limit: stringField(),
      offset: stringField(),
    }),
  },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Search and page the mapping edges of a crosswalk revision',
    responses: { 200: responseField(listApiResponseSchema(mappingSchema), 'Crosswalk mappings') },
  }
);

export const saveFigshareCrosswalkMappingsRoute = apiRoute(
  'put',
  '/:branding/:portal/api/figshare-crosswalks/:id/mappings',
  'webservice/FigshareCrosswalkController',
  'saveMappings',
  {
    params: idParams,
    body: {
      required: true,
      content: {
        'application/json': {
          schema: objectField(
            {
              revision: integerField('Expected working revision'),
              changes: arrayField(
                objectField(
                  {
                    op: stringField("'add' or 'remove'"),
                    localEntryId: stringField(),
                    figshareCategoryId: stringField(),
                    matchType: stringField(),
                    status: stringField(),
                  },
                  ['op', 'localEntryId', 'figshareCategoryId']
                )
              ),
            },
            ['revision', 'changes']
          ),
        },
      },
    },
  },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Batch upsert or delete mapping edges with optimistic revision control',
    responses: { 200: responseField(crosswalkSchema, 'Crosswalk updated') },
  }
);

export const approveFigshareCrosswalkRoute = apiRoute(
  'post',
  '/:branding/:portal/api/figshare-crosswalks/:id/approve',
  'webservice/FigshareCrosswalkController',
  'approve',
  {
    params: idParams,
    body: {
      required: true,
      content: { 'application/json': { schema: objectField({ revision: integerField() }, ['revision']) } },
    },
  },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Promote the working revision to the approved revision',
    responses: { 200: responseField(crosswalkSchema, 'Crosswalk approved') },
  }
);

export const getFigshareCrosswalkRoute = apiRoute(
  'get',
  '/:branding/:portal/api/figshare-crosswalks/:id',
  'webservice/FigshareCrosswalkController',
  'get',
  { params: idParams },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Get a Figshare crosswalk',
    responses: { 200: responseField(crosswalkSchema, 'Figshare crosswalk') },
  }
);

export const deleteFigshareCrosswalkRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/figshare-crosswalks/:id',
  'webservice/FigshareCrosswalkController',
  'delete',
  { params: idParams },
  {
    tags: ['Figshare Crosswalk'],
    summary: 'Delete a draft crosswalk; approved crosswalks archive instead',
    responses: { 204: { description: 'Crosswalk deleted or archived' } },
  }
);

export const figshareCrosswalkApiRoutes = [
  listFigshareCrosswalksRoute,
  createFigshareCrosswalkRoute,
  getFigshareCrosswalkUsageRoute,
  listFigshareCrosswalkLocalEntriesRoute,
  listFigshareCrosswalkMappingsRoute,
  saveFigshareCrosswalkMappingsRoute,
  approveFigshareCrosswalkRoute,
  getFigshareCrosswalkRoute,
  deleteFigshareCrosswalkRoute,
];

// Integration audit

const integrationAuditBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const integrationAuditInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');
const integrationAuditBodyFallback = ['body'] as const;

export const getIntegrationAuditRoute = apiRoute(
  'get',
  '/:branding/:portal/api/integration-audit/:oid',
  'webservice/IntegrationAuditController',
  'getAuditLog',
  {
    params: oidParams,
    query: objectField({
      status: stringField('Integration status filter'),
      dateFrom: stringField('Start date filter'),
      dateTo: stringField('End date filter'),
      page: stringField('Page number'),
      pageSize: stringField('Page size'),
    }),
    legacyParamFallbacks: {
      status: integrationAuditBodyFallback,
      dateFrom: integrationAuditBodyFallback,
      dateTo: integrationAuditBodyFallback,
      page: integrationAuditBodyFallback,
      pageSize: integrationAuditBodyFallback,
    },
  },
  {
    tags: ['Integration Audit'],
    summary: 'Get integration audit log',
    responses: {
      200: responseField(listApiResponseSchema(recordAuditEntrySchema), 'Integration audit log'),
      400: integrationAuditBadRequestResponse,
      500: integrationAuditInternalServerErrorResponse,
    },
  }
);

export const integrationAuditApiRoutes = [getIntegrationAuditRoute];

// Notifications

const notificationsBadRequestResponse = responseField(apiErrorResponseSchema, 'Bad request');
const notificationsInternalServerErrorResponse = responseField(apiErrorResponseSchema, 'Internal server error');

export const sendNotificationRoute = apiRoute(
  'post',
  '/:branding/:portal/api/sendNotification',
  'EmailController',
  'sendNotification',
  {
    body: { required: true, content: { 'application/json': { schema: notificationBody } } },
  },
  {
    tags: ['Notifications'],
    summary: 'Send notification email',
    responses: {
      200: responseField(apiActionResponseSchema, 'Notification sent'),
      400: notificationsBadRequestResponse,
      500: notificationsInternalServerErrorResponse,
    },
  }
);

export const notificationApiRoutes = [sendNotificationRoute];

// SIEM

export const getSiemConfigRoute = apiRoute(
  'get',
  '/:branding/:portal/api/siem/config',
  'webservice/SiemController',
  'getConfig',
  {},
  {
    tags: ['SIEM'],
    summary: 'Get SIEM config',
    responses: { 200: responseField(anyObject, 'SIEM config'), 400: errorResponse, 500: errorResponse },
  }
);

export const saveSiemConfigRoute = apiRoute(
  'put',
  '/:branding/:portal/api/siem/config',
  'webservice/SiemController',
  'saveConfig',
  {
    body: { required: true, content: { 'application/json': { schema: configSchema } } },
  },
  {
    tags: ['SIEM'],
    summary: 'Save SIEM config',
    responses: { 200: responseField(anyObject, 'SIEM config saved'), 400: errorResponse, 500: errorResponse },
  }
);

export const getSiemEventsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/siem/events',
  'webservice/SiemController',
  'getEvents',
  {
    query: siemEventsQuery,
  },
  {
    tags: ['SIEM'],
    summary: 'List SIEM events',
    responses: { 200: responseField(listResponse, 'SIEM events'), 400: errorResponse, 500: errorResponse },
  }
);

export const getSiemDeliveryStatusRoute = apiRoute(
  'get',
  '/:branding/:portal/api/siem/delivery-status',
  'webservice/SiemController',
  'getDeliveryStatus',
  {
    query: siemDeliveryStatusQuery,
  },
  {
    tags: ['SIEM'],
    summary: 'List SIEM delivery attempts',
    responses: { 200: responseField(listResponse, 'SIEM delivery attempts'), 400: errorResponse, 500: errorResponse },
  }
);

export const testSiemDestinationRoute = apiRoute(
  'post',
  '/:branding/:portal/api/siem/test',
  'webservice/SiemController',
  'testDestination',
  {
    body: { required: true, content: { 'application/json': { schema: testSchema } } },
  },
  {
    tags: ['SIEM'],
    summary: 'Test SIEM destination',
    responses: { 200: responseField(anyObject, 'SIEM test result'), 400: errorResponse, 500: errorResponse },
  }
);

export const siemApiRoutes = [
  getSiemConfigRoute,
  saveSiemConfigRoute,
  getSiemEventsRoute,
  getSiemDeliveryStatusRoute,
  testSiemDestinationRoute,
];

// Branding

// Branding API

export const brandingConfigRoute = apiRoute(
  'get',
  '/:branding/:portal/api/branding/config',
  'webservice/BrandingController',
  'config',
  {},
  {
    tags: ['Branding'],
    summary: 'Get branding Admin state',
    responses: { 200: responseField(brandingAdminStateSchema, 'Active, draft, versions, limits, counters, warnings') },
  }
);

export const brandingDraftRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/draft',
  'webservice/BrandingController',
  'draft',
  {
    body: { required: true, content: { 'application/json': { schema: brandingDraftBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Save colour draft with expected revision',
    responses: { 200: responseField(brandingAdminStateSchema, 'Complete canonical Admin state') },
  }
);

export const brandingFaceUploadRoute = apiRoute(
  'put',
  '/:branding/:portal/api/branding/draft/typeface/faces/:slot',
  'webservice/BrandingController',
  'uploadFace',
  {
    params: brandingSlotParams,
    body: { content: { 'multipart/form-data': { schema: brandingFaceUploadBody } } },
    files: {
      face: {
        required: true,
        multiple: false,
        // Default maximum; operator-configurable at runtime (see branding config).
        // The service re-enforces the runtime value as the second boundary.
        maxBytes: 2 * 1024 * 1024,
        description: 'Typeface face upload (WOFF2 validated structurally; client MIME is not trusted)',
      },
    },
  },
  {
    tags: ['Branding'],
    summary: 'Upload a typeface face to the draft',
    responses: { 200: responseField(brandingAdminStateSchema, 'Complete canonical Admin state') },
  }
);

export const brandingFaceDeleteRoute = apiRoute(
  'delete',
  '/:branding/:portal/api/branding/draft/typeface/faces/:slot',
  'webservice/BrandingController',
  'deleteFace',
  {
    params: brandingSlotParams,
    body: { content: { 'application/json': { schema: brandingExpectedRevisionBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Remove one draft typeface face',
    responses: { 200: responseField(brandingAdminStateSchema, 'Complete canonical Admin state') },
  }
);

export const brandingUseDefaultRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/draft/typeface/use-default',
  'webservice/BrandingController',
  'useDefault',
  {
    body: { required: true, content: { 'application/json': { schema: brandingExpectedRevisionBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Set the draft typeface to Default Typography',
    responses: { 200: responseField(brandingAdminStateSchema, 'Complete canonical Admin state') },
  }
);

export const brandingRevertRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/draft/typeface/revert',
  'webservice/BrandingController',
  'revert',
  {
    body: { required: true, content: { 'application/json': { schema: brandingExpectedRevisionBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Copy the active typeface into the draft only',
    responses: { 200: responseField(brandingAdminStateSchema, 'Complete canonical Admin state') },
  }
);

export const brandingPreviewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/preview',
  'webservice/BrandingController',
  'preview',
  { body: { content: { 'application/json': { schema: brandingExpectedRevisionBody } } } },
  {
    tags: ['Branding'],
    summary: 'Create a single-use CSS preview for the exact draft revision',
    responses: { 200: responseField(brandingPreviewResponseSchema, 'Branding preview generated') },
  }
);

export const brandingVersionsRoute = apiRoute(
  'get',
  '/:branding/:portal/api/branding/versions',
  'webservice/BrandingController',
  'versions',
  {},
  {
    tags: ['Branding'],
    summary: 'List newest retained branding versions',
    responses: { 200: responseField(arrayField(brandingVersionEntrySchema), 'Retained versions newest first') },
  }
);

export const brandingVersionPreviewRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/versions/:versionId/preview',
  'webservice/BrandingController',
  'versionPreview',
  {
    params: brandingVersionIdParams,
  },
  {
    tags: ['Branding'],
    summary: 'Preview a retained version without mutating the draft',
    responses: { 200: responseField(brandingPreviewResponseSchema, 'Historical preview generated') },
  }
);

export const brandingPublishRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/publish',
  'webservice/BrandingController',
  'publish',
  {
    body: { required: true, content: { 'application/json': { schema: brandingPublishBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Publish the draft using both expected counters',
    responses: { 200: responseField(brandingPublishStateResponseSchema, 'Complete Admin state after publish') },
  }
);

export const brandingRestoreRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/restore/:versionId',
  'webservice/BrandingController',
  'restore',
  {
    params: brandingVersionIdParams,
    body: { required: true, content: { 'application/json': { schema: brandingRestoreBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Immediately restore a retained version as a new version',
    responses: { 200: responseField(brandingPublishStateResponseSchema, 'Complete Admin state after restore') },
  }
);

export const brandingRollbackRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/rollback/:versionId',
  'webservice/BrandingController',
  'rollback',
  {
    params: brandingVersionIdParams,
    body: { content: { 'application/json': { schema: brandingRestoreBody } } },
  },
  {
    tags: ['Branding'],
    summary: 'Deprecated rollback alias with restore semantics',
    description:
      'Deprecated: calls the same implementation as restore, returns a Deprecation header, and will be removed in the next major release. Use restore instead.',
    responses: { 200: responseField(brandingRollbackResponseSchema, 'Branding restore complete (deprecated alias)') },
  }
);

export const brandingLogoRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/logo',
  'webservice/BrandingController',
  'logo',
  {
    body: { content: { 'multipart/form-data': { schema: logoUploadBody } } },
    files: {
      logo: {
        required: true,
        multiple: false,
        maxBytes: 512 * 1024,
        mimeTypes: ['image/png', 'image/jpeg', 'image/svg+xml'],
        description: 'Branding logo upload',
      },
    },
  },
  {
    tags: ['Branding'],
    summary: 'Upload branding logo',
    responses: { 200: responseField(brandingLogoResponseSchema, 'Branding logo uploaded') },
  }
);

export const brandingFaviconRoute = apiRoute(
  'post',
  '/:branding/:portal/api/branding/favicon',
  'webservice/BrandingController',
  'favicon',
  {
    body: { content: { 'multipart/form-data': { schema: faviconUploadBody } } },
    files: {
      favicon: {
        required: true,
        multiple: false,
        maxBytes: 256 * 1024,
        mimeTypes: ['image/png', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'],
        description: 'Branding favicon upload',
      },
    },
  },
  {
    tags: ['Branding'],
    summary: 'Upload branding favicon',
    responses: { 200: responseField(brandingLogoResponseSchema, 'Branding favicon uploaded') },
  }
);

export const brandingHistoryRoute = apiRoute(
  'get',
  '/:branding/:portal/api/branding/history',
  'webservice/BrandingController',
  'history',
  {},
  {
    tags: ['Branding'],
    summary: 'Get branding history',
    responses: { 200: responseField(arrayField(brandingHistoryRecordSchema), 'Branding history') },
  }
);

export const brandingApiRoutes = [
  brandingConfigRoute,
  brandingDraftRoute,
  brandingFaceUploadRoute,
  brandingFaceDeleteRoute,
  brandingUseDefaultRoute,
  brandingRevertRoute,
  brandingPreviewRoute,
  brandingVersionsRoute,
  brandingVersionPreviewRoute,
  brandingPublishRoute,
  brandingRestoreRoute,
  brandingRollbackRoute,
  brandingLogoRoute,
  brandingFaviconRoute,
  brandingHistoryRoute,
];

// Branding browser endpoints
function brandingAppRoute(route: ApiRouteDefinition, path: string): ApiRouteDefinition {
  return { ...route, path, controller: 'BrandingAppController' };
}

const brandingUploadApiRoutes = [brandingFaceUploadRoute, brandingLogoRoute, brandingFaviconRoute];
export const brandingOperationRoutes = [
  ...brandingApiRoutes.filter(route => !brandingUploadApiRoutes.includes(route)),
  brandingAppRoute(brandingConfigRoute, '/:branding/:portal/app/branding/config'),
  brandingAppRoute(brandingDraftRoute, '/:branding/:portal/app/branding/draft'),
  brandingAppRoute(brandingFaceDeleteRoute, '/:branding/:portal/app/branding/draft/typeface/faces/:slot'),
  brandingAppRoute(brandingUseDefaultRoute, '/:branding/:portal/app/branding/draft/typeface/use-default'),
  brandingAppRoute(brandingRevertRoute, '/:branding/:portal/app/branding/draft/typeface/revert'),
  brandingAppRoute(brandingPreviewRoute, '/:branding/:portal/app/branding/preview'),
  brandingAppRoute(brandingVersionsRoute, '/:branding/:portal/app/branding/versions'),
  brandingAppRoute(brandingVersionPreviewRoute, '/:branding/:portal/app/branding/versions/:versionId/preview'),
  brandingAppRoute(brandingPublishRoute, '/:branding/:portal/app/branding/publish'),
  brandingAppRoute(brandingRestoreRoute, '/:branding/:portal/app/branding/restore/:versionId'),
  brandingAppRoute(brandingRollbackRoute, '/:branding/:portal/app/branding/rollback/:versionId'),
  {
    ...brandingPreviewRoute,
    path: '/:branding/:portal/preview',
    controller: 'BrandingController',
    action: 'createPreview',
    preparation: { request: brandingPreviewPreparation, failure: brandingOperationFailure },
  },
];

export const brandingUploadRoutes = [
  ...brandingUploadApiRoutes,
  brandingAppRoute(brandingFaceUploadRoute, '/:branding/:portal/app/branding/draft/typeface/faces/:slot'),
  brandingAppRoute(brandingLogoRoute, '/:branding/:portal/app/branding/logo'),
  brandingAppRoute(brandingFaviconRoute, '/:branding/:portal/app/branding/favicon'),
];

// Branding asset and API documentation delivery
export const brandingDeliveryRoutes = (
  [
    ['get', '/:branding/:portal/styles/theme.css', 'renderCss'],
    ['get', '/:branding/:portal/preview/:token.css', 'renderPreviewCss'],
    ['all', '/:branding/:portal/images/logo', 'renderImage'],
    ['all', '/:branding/:portal/images/favicon', 'renderFavicon'],
    ['get', '/:branding/:portal/api-docs.apib', 'renderApiB'],
    ['get', '/:branding/:portal/api-docs.json', 'renderSwaggerJSON'],
    ['get', '/:branding/:portal/api-docs.yaml', 'renderSwaggerYAML'],
    ['get', '/:branding/:portal/admin/api-docs/openapi.json', 'renderSwaggerJSON'],
  ] as const
).map(([method, path, action]) => ({ method, path, controller: 'BrandingController', action }));

export const fontDeliveryRoute = {
  method: 'get' as const,
  path: '/fonts/branding/:branding/:sha256.woff2',
  controller: 'BrandingController',
  action: 'renderFont',
};

// Authentication

export const authenticationRoutes = (
  [
    ['post', '/user/login_local', 'localLogin'],
    ['post', '/user/login_aaf', 'aafLogin'],
    ['get', '/user/login_oidc', 'openidConnectLogin'],
    ['get', '/user/begin_oidc', 'beginOidc'],
    ['head', '/user/begin_oidc', 'disallowedHeadRequestHandler'],
    ['get', '/user/info', 'info'],
    ['get', '/:branding/:portal/user/info', 'info'],
    ['post', '/:branding/:portal/user/logout', 'logout'],
    ['get', '/:branding/:portal/user/logout', 'logout'],
  ] as const
).map(([method, path, action]) => ({ method, path, action, controller: 'UserController' }));

// Pages

const pageMountsDefinitions = [
  ['/home', 'RenderViewController', 'render', 'homepage', 'welcome-title', 'public'],
  ['/user/login', 'UserController', 'login', 'user/login', '', 'public'],
  ['/researcher/home', 'RenderViewController', 'render', 'researcher/home', 'welcome-title'],
  ['/record/search', 'RenderViewController', 'render', 'record/search', 'record-search-heading'],
  ['/availableServicesList', 'RenderViewController', 'render', 'availableServicesList', 'List of available services'],
  ['/getAdvice', 'RenderViewController', 'render', 'getAdvice', 'Get advice'],
  ['/user/profile', 'UserController', 'profile', 'user/profile'],
  ['/admin', 'RenderViewController', 'render', 'admin/home'],
  ['/admin/harvest-runs', 'AdminController', 'harvestRunsIndex', 'admin/harvest-runs'],
  ['/admin/roles', 'AdminController', 'rolesIndex', 'admin/roles'],
  ['/admin/siem', 'RenderViewController', 'render', 'admin/siem', 'menu-siemconfiguration'],
  ['/admin/translation', 'RenderViewController', 'render', 'admin/translation'],
  ['/admin/users', 'AdminController', 'usersIndex', 'admin/users'],
  ['/admin/api-docs', 'RenderViewController', 'render', 'admin/api-docs'],
  ['/admin/branding', 'RenderViewController', 'render', 'admin/branding'],
  ['/admin/dashboard-config', 'DashboardConfigController', 'editor', 'admin/dashboard-config'],
  ['/admin/deletedRecords', 'RecordController', 'renderDeletedRecords', 'admin/deletedRecords'],
  ['/admin/export', 'ExportController', 'index', 'export/index'],
  [
    '/admin/integrations/figshare/vocabularies',
    'RenderViewController',
    'render',
    'admin/integrations/figshare/vocabularies',
    'figshare-vocab-title',
  ],
  ['/admin/named-query', 'NamedQueryController', 'editor', 'admin/named-query'],
  ['/admin/report/:name', 'ReportController', 'render', 'admin/report'],
  ['/admin/reports', 'ReportsController', 'render', 'admin/reports'],
  ['/admin/vocabulary/manager', 'VocabularyController', 'manager', 'admin/vocabulary'],
  ['/admin/appconfig/edit/:appConfigId', 'AppConfigController', 'editAppConfig', 'admin/appconfig'],
  ['/export', 'ExportController', 'index', 'export/index'],
  ['/record/:recordType/edit', 'RecordController', 'edit', 'record/edit'],
  ['/record/edit/:oid', 'RecordController', 'edit', 'record/edit'],
  ['/record/finalise/:recordType/edit/:oid', 'RecordController', 'edit', 'record/edit'],
  ['/record/view/:oid', 'RecordController', 'view', 'record/view'],
  ['/record/view-orig/:oid', 'RecordController', 'view', 'record/view-orig'],
  ['/record/viewAudit/:oid', 'RecordAuditController', 'render', 'record/viewAudit'],
  // This literal must precede the parameterized dashboard URL.
  ['/dashboard/consolidated', 'RecordController', 'redirectLegacyConsolidatedDashboard', 'dashboard'],
  ['/dashboard-view/:dashboardView', 'RecordController', 'renderDashboardView', 'dashboard'],
  ['/dashboard/:recordType', 'RecordController', 'render', 'dashboard'],
] as const;
const allPaths = new Set([
  '/home',
  '/researcher/home',
  '/record/search',
  '/availableServicesList',
  '/getAdvice',
  '/user/profile',
  '/admin',
  '/admin/harvest-runs',
  '/admin/roles',
  '/admin/siem',
  '/admin/translation',
  '/admin/users',
  '/record/view/:oid',
  '/record/view-orig/:oid',
]);
export const pageRoutes = pageMountsDefinitions.map(([path, controller, action, view, title, access]) => ({
  method: allPaths.has(path) ? ('all' as const) : ('get' as const),
  path: '/:branding/:portal' + path,
  controller,
  action,
  view,
  title,
  access,
}));

// Dynamic assets

export const dynamicAssetRoutes = [
  ['/dynamic/:asset', 'get'],
  ['/:branding/:portal/dynamic/:asset', 'get'],
  ['/:branding/:portal/dynamicAsset/formCompiledItems/:recordType{/:oid}', 'getFormCompiledItems'],
  ['/:branding/:portal/dynamicAsset/adminReportTemplates/:reportName', 'getAdminReportTemplates'],
  [
    '/:branding/:portal/dynamicAsset/recordDashboardTemplates/:recordType/:workflowStage',
    'getRecordDashboardTemplates',
  ],
  ['/:branding/:portal/dynamicAsset/dashboardViewTemplates/:dashboardView/:stepName', 'getDashboardViewTemplates'],
].map(([path, action]) => ({ method: 'get' as const, path, action, controller: 'DynamicAssetController' }));

// Reference reads and browser aliases

const referenceMountsBrowserReads = [
  ['/record/type', 'RecordController', 'getAllTypes'],
  ['/record/type/:recordType', 'RecordController', 'getType'],
  ['/record/wfSteps/:recordType', 'RecordController', 'getWorkflowSteps'],
  ['/dashboard/type', 'RecordController', 'getAllDashboardTypes'],
  ['/dashboard/type/:dashboardType', 'RecordController', 'getDashboardType'],
  ['/dashboard/view/:dashboardView', 'RecordController', 'getDashboardView'],
  ['/dashboard/settings/workflow/:recordType', 'RecordController', 'getDashboardWorkflowSettings'],
  ['/dashboard/settings/view/:dashboardView', 'RecordController', 'getDashboardViewSettings'],
  ['/workspaces/types', 'WorkspaceTypesController', 'get'],
  ['/workspaces/types/:name', 'WorkspaceTypesController', 'getOne'],
  ['/locales', 'TranslationController', 'getLanguages'],
  ['/locales/:lng/translation.json', 'TranslationController', 'getNamespace'],
  ['/locales/:lng/:ns.json', 'TranslationController', 'getNamespace'],
  ['/app/i18n/entries', 'TranslationController', 'listEntriesApp'],
  ['/app/i18n/bundles/:locale/:namespace', 'TranslationController', 'getBundleApp'],
] as const;

const dashboardReads = dashboardConfigApiRoutes.filter(route => route.method === 'get');
export const metadataReadRoutes = [
  ...referenceMountsBrowserReads.map(([path, controller, action]) => ({
    method: 'get' as const,
    path: '/:branding/:portal' + path,
    controller,
    action,
  })),
  ...dashboardReads,
  ...dashboardReads
    .filter(route => route.action !== 'retiredOperation' && route.action !== 'migrationPreflight')
    .map(route => ({
      ...route,
      path: route.path.replace('/api/', '/admin/'),
      controller: 'DashboardConfigController',
    })),
];

export const appConfigFormReadRoute = {
  method: 'get' as const,
  path: '/:branding/:portal/appconfig/form/:appConfigId',
  controller: 'AppConfigController',
  action: 'getAppConfigForm',
};

export const configurationReadRoutes = [
  getAppConfigByIdRoute,
  listEntriesRoute,
  getEntryRoute,
  getBundleRoute,
  ...formApiRoutes,
];

export const formDeliveryRoutes = ['/record/form/:name', '/record/form/:name/:oid'].map(path => ({
  method: 'get' as const,
  path: '/:branding/:portal' + path,
  controller: 'RecordController',
  action: 'getForm',
}));

/** FM-002's complete FM-023 selection, derived from the executable declarations. */
export const referenceReadDeclarations = [
  ...recordTypeApiRoutes,
  ...metadataReadRoutes,
  ...configurationReadRoutes,
  ...formDeliveryRoutes,
  appConfigFormReadRoute,
];

// Record and query reads and browser aliases

export const recordSchemaReadRoutes = recordSchemaApiRoutes;
const apiReads = recordApiRoutes.filter(route =>
  [
    'listRecords',
    'listDeletedRecords',
    'getDeletedRecord',
    'getMeta',
    'getObjectMeta',
    'getPermissions',
    'getRecordAudit',
  ].includes(route.action)
);
// Literal lists precede object identifiers, as in the accepted route inventory.
apiReads.sort((a, b) => Number(!a.path.endsWith('/list')) - Number(!b.path.endsWith('/list')));
const readMountsBrowserReads = [
  ['/listRecords', 'getRecordList'],
  ['/listDeletedRecords', 'getDeletedRecordList'],
  ['/record/metadata/:oid', 'getMeta'],
  ['/record/default/:name', 'getMetaDefault'],
  ['/record/delete/:oid', 'getDeletedRecord'],
  ['/record/:oid/permissions', 'getPermissions'],
  ['/record/:oid/relatedRecords', 'getRelatedRecords'],
  ['/record/search/:type', 'search'],
].map(([path, action]) => ({
  method: 'get' as const,
  path: '/:branding/:portal' + path,
  controller: 'RecordController',
  action,
}));
const exportReads = [
  ...exportApiRoutes,
  ...exportApiRoutes.map(r => ({ ...r, path: r.path.replace('/api/', '/'), controller: 'ExportController' })),
];
export const recordReadRoutes = [
  ...apiReads,
  ...readMountsBrowserReads,
  ...exportReads,
  ...recordSchemaReadRoutes,
  {
    method: 'all' as const,
    path: '/:branding/:portal/workspaces/list',
    controller: 'RecordController',
    action: 'listWorkspaces',
  },
];
const reportReads = reportsApiRoutes.filter(
  r => r.action !== 'executeNamedQuery' && (r.method === 'get' || r.action === 'previewConfig')
);
export const queryReadRoutes = [
  executeNamedQueryRoute,
  ...reportReads,
  ...reportReads.map(r => ({ ...r, path: r.path.replace('/api/', '/admin/'), controller: 'ReportController' })),
  ...namedQueryApiRoutes.filter(r => r.method === 'get'),
  ...harvestRunApiRoutes,
  ...siemApiRoutes.filter(r => r.method === 'get'),
  searchRecordsRoute,
  ...integrationAuditApiRoutes,
  ...[
    ['/admin/getReport', 'ReportController', 'get'],
    ['/admin/getReportResults', 'ReportController', 'getResults'],
    ['/admin/downloadReportCSV', 'ReportController', 'downloadCSV'],
    ['/record/viewAudit/:oid/audit', 'RecordAuditController', 'audit'],
    ['/record/viewAudit/:oid/permissions', 'RecordAuditController', 'permissions'],
    ['/record/viewAudit/:oid/integration-audit', 'RecordAuditController', 'integrationAudit'],
    ['/record/integrationStatus/:oid', 'RecordAuditController', 'integrationStatus'],
  ].map(([path, controller, action]) => ({
    method: 'get' as const,
    path: '/:branding/:portal' + path,
    controller,
    action:
      (
        {
          audit: 'getAuditData',
          permissions: 'getPermissionsData',
          integrationAudit: 'getIntegrationAuditData',
          integrationStatus: 'getIntegrationStatusData',
        } as Record<string, string>
      )[action] ?? action,
  })),
];

/** FM-024 selection; the FM-019 metadata GET keeps its existing action. */
export const recordQueryReadDeclarations = [...queryReadRoutes, ...recordReadRoutes].filter(
  route => !(route.controller === 'webservice/RecordController' && route.action === 'getMeta')
);

// Identity administration and browser aliases

// Account linking and audit disclosure retain explicit dependencies; do not mount incomplete slices.
const administrationActions = new Set([
  'createUser',
  'updateUser',
  'disableUser',
  'enableUser',
  'generateAPIToken',
  'revokeAPIToken',
  'listSystemRoles',
  'createSystemRole',
]);
const administrationAliases = [
  ['post', '/admin/users/:id/disable', 'AdminController', 'disableUser'],
  ['post', '/admin/users/:id/enable', 'AdminController', 'enableUser'],
  ['post', '/admin/users/genKey', 'AdminController', 'generateUserKey'],
  ['post', '/admin/users/revokeKey', 'AdminController', 'revokeUserKey'],
  ['post', '/admin/users/newUser', 'AdminController', 'addLocalUser'],
  ['post', '/admin/users/update', 'AdminController', 'updateUserDetails'],
  ['post', '/admin/roles/user', 'AdminController', 'updateUserRoles'],
  ['get', '/admin/roles/get', 'AdminController', 'getBrandRoles'],
  ['post', '/user/genKey', 'UserController', 'generateUserKey'],
  ['post', '/user/revokeKey', 'UserController', 'revokeUserKey'],
  ['post', '/user/update', 'UserController', 'update'],
] as const;
export const identityAdministrationRoutes = [
  ...userApiRoutes.filter(route => administrationActions.has(route.action)),
  ...administrationAliases.map(([method, path, controller, action]) => ({
    method,
    path: '/:branding/:portal' + path,
    controller,
    action,
  })),
];

const linkActions = new Set([
  'listUsers',
  'getUser',
  'searchLinkCandidates',
  'getUserLinks',
  'getUserAudit',
  'linkAccounts',
]);
const linkAliases = [
  ['get', '/admin/users/get', 'getUsers'],
  ['get', '/admin/users/link/candidates', 'searchLinkCandidates'],
  ['get', '/admin/users/:id/links', 'getUserLinks'],
  ['get', '/admin/users/:id/audit', 'getUserAudit'],
  ['post', '/admin/users/link', 'linkAccounts'],
] as const;
export const identityLinkRoutes = [
  ...userApiRoutes.filter(route => linkActions.has(route.action)),
  ...linkAliases.map(([method, path, action]) => ({
    method,
    path: '/:branding/:portal' + path,
    controller: 'AdminController',
    action,
  })),
];

export const adminOperationRoutes = adminApiRoutes;

export const siemWriteRoutes = siemApiRoutes.filter(r => ['saveConfig', 'testDestination'].includes(r.action));

/** FM-025 only: existing read families and FM-026 mutations stay outside this selection. */
export const identityAdministrationDeclarations = [
  ...identityAdministrationRoutes,
  ...identityLinkRoutes,
  ...siemWriteRoutes,
  ...adminOperationRoutes,
];

// Integration operations and browser aliases

const apiRoutes = vocabularyApiRoutes.filter(r => !['import', 'sync'].includes(r.action));
export const vocabularyAdministrationRoutes = [
  ...apiRoutes,
  ...apiRoutes
    .filter(r => r.action !== 'reorder')
    .map(r => ({ ...r, path: r.path.replace('/api/', '/admin/'), controller: 'VocabularyController' })),
];

export const vocabularyIntegrationRoutes = [
  importVocabularyRoute,
  syncVocabularyRoute,
  ...[importVocabularyRoute, syncVocabularyRoute].map(route => ({
    ...route,
    path: route.path.replace('/api/', '/admin/'),
    controller: 'VocabularyController',
    ...(route === syncVocabularyRoute
      ? { preparation: { request: optionalSyncBodyPreparation, failure: vocabularyIntegrationFailure } }
      : {}),
  })),
];

export const figshareAdministrationRoutes = [...figshareCrosswalkApiRoutes, ...figshareVocabularyApiRoutes];

export const integrationOperationRoutes = [
  indexRecordRoute,
  indexAllRecordsRoute,
  removeAllIndexedRoute,
  sendNotificationRoute,
];

const integrationMountsDefinitions = [
  ['get', '/vocab/:vocabIdOrSlug', 'get'],
  ['get', '/vocab/:vocabIdOrSlug/entries', 'entries'],
  ['get', '/vocab/:vocabIdOrSlug/children', 'children'],
  ['get', '/vocab/:vocabIdOrSlug/expandPath', 'expandPath'],
  ['get', '/query/vocab/:queryId', 'getRecords'],
  ['post', '/external/vocab/:provider', 'externalEntries'],
  ['post', '/service/vocab/:serviceId', 'serviceEntries'],
] as const;
export const formVocabularyRoutes = [
  ...integrationMountsDefinitions.map(([method, path, action]) => ({
    method,
    path: '/:branding/:portal' + path,
    controller: 'FormVocabularyController',
    action,
  })),
  { method: 'get' as const, path: '/:branding/:portal/user/find', controller: 'UserController', action: 'find' },
];
export interface IntegrationPreparation {
  readonly request: RequestPreparation<BrandingOperationsInput>;
  failure(input: BrandingOperationsInput, request: ReferenceRequest, error: unknown): ReferenceResult;
}
export const integrationDeclarations: readonly (ApiRouteDefinition & {
  readonly preparation?: IntegrationPreparation;
})[] = [
  ...vocabularyAdministrationRoutes,
  ...vocabularyIntegrationRoutes,
  ...brandingOperationRoutes,
  ...figshareAdministrationRoutes,
  ...integrationOperationRoutes,
  ...formVocabularyRoutes,
];

// Mutations and browser aliases

const actions = new Set([
  'create',
  'updateMeta',
  'updateObjectMeta',
  'deleteRecord',
  'restoreRecord',
  'destroyDeletedRecord',
  'transitionWorkflow',
  'addUserEdit',
  'removeUserEdit',
  'addUserView',
  'removeUserView',
  'addRoleEdit',
  'removeRoleEdit',
  'addRoleView',
  'removeRoleView',
]);
const browserRoutes = [
  ['post', '/recordmeta/:recordType', 'create'],
  ['put', '/recordmeta/:oid', 'update'],
  ['delete', '/record/delete/:oid', 'delete'],
  ['put', '/record/delete/:oid', 'restoreRecord'],
  ['delete', '/record/destroy/:oid', 'destroyDeletedRecord'],
  ['post', '/record/workflow/step/:targetStep/:oid', 'stepTo'],
] as const;
export const recordMutationRoutes = [
  ...recordApiRoutes.filter(route => actions.has(route.action)),
  ...browserRoutes.map(([method, path, action]) => ({
    method,
    path: '/:branding/:portal' + path,
    controller: 'RecordController',
    action,
  })),
];

const dashboardWrites = dashboardConfigApiRoutes.filter(route => route.method !== 'get');
export const configurationWriteRoutes = [
  ...appConfigApiRoutes.filter(route => route.method !== 'get'),
  ...translationApiRoutes.filter(route => route.method !== 'get'),
  ...dashboardWrites,
  ...dashboardWrites
    .filter(route => route.action !== 'retiredOperation')
    .map(route => ({
      ...route,
      path: route.path.replace('/api/', '/admin/'),
      controller: 'DashboardConfigController',
    })),
  ...[
    ['/appconfig/form/:appConfigId', 'AppConfigController', 'saveAppConfig'],
    ['/app/i18n/entries/:locale/:namespace/:key*', 'TranslationController', 'setEntryApp'],
    ['/app/i18n/bundles/:locale/:namespace', 'TranslationController', 'setBundleApp'],
    ['/app/i18n/bundles/:locale/:namespace/enabled', 'webservice/TranslationController', 'updateBundleEnabled'],
  ].map(([path, controller, action]) => ({
    method: 'post' as const,
    path: '/:branding/:portal' + path,
    controller,
    action,
  })),
];

const reportWrites = reportsApiRoutes.filter(route =>
  ['createConfig', 'updateConfig', 'deleteConfig'].includes(route.action)
);
export const queryWriteRoutes = [
  ...namedQueryApiRoutes.filter(route => route.method !== 'get'),
  ...reportWrites,
  ...reportWrites.map(route => ({
    ...route,
    path: route.path.replace('/api/', '/admin/'),
    controller: 'ReportController',
  })),
];

export const harvestMutationRoutes = recordApiRoutes.filter(route =>
  ['harvest', 'legacyHarvest'].includes(route.action)
);

export const configuredActionRoutes = [
  {
    method: 'post' as const,
    path: '/:branding/:portal/action/:action',
    controller: 'ActionController',
    action: 'callService',
  },
];

export const mutationDeclarations = [
  ...configurationWriteRoutes,
  ...queryWriteRoutes,
  ...recordMutationRoutes,
  ...harvestMutationRoutes,
  ...configuredActionRoutes,
];

// Datastreams

export const datastreamReadRoutes = [
  listDatastreamsRoute,
  getDataStreamRoute,
  ...['record', 'companion/record'].map(prefix => ({
    method: 'get' as const,
    path: '/:branding/:portal/' + prefix + '/:oid/attach/:attachId',
    controller: 'RecordController',
    action: 'doAttachment',
    headBehavior: 'fallthrough' as const,
  })),
  {
    method: 'get' as const,
    path: '/:branding/:portal/record/:oid/attachments',
    controller: 'RecordController',
    action: 'getAttachments',
  },
  {
    method: 'get' as const,
    path: '/:branding/:portal/record/:oid/datastream*',
    controller: 'RecordController',
    action: 'getDataStream',
  },
];

// Uploads

export const resumableUploadRoutes = ['', '/:attachId'].flatMap(suffix =>
  [false, true].map(companion => ({
    method: 'all' as const,
    responses: {},
    path: `/:branding/:portal/${companion ? 'companion/' : ''}record/:oid/attach${suffix}`,
    controller: 'RecordController',
    action: 'doAttachment',
  }))
);

export const uploadDeclarations = [addDataStreamsRoute, ...brandingUploadRoutes, ...resumableUploadRoutes];

// Progress

export const progressOperationRoutes = [
  ...(['post', 'put', 'delete', 'get'] as const).map((method, index) => ({
    method,
    path: '/:branding/:portal/asynch',
    controller: 'AsynchController',
    action: ['start', 'update', 'stop', 'progress'][index]!,
  })),
  {
    method: 'get' as const,
    path: '/:branding/:portal/asynch/subscribe/:roomId',
    controller: 'AsynchController',
    action: 'subscribe',
  },
  {
    method: 'delete' as const,
    path: '/:branding/:portal/asynch/subscribe/:roomId',
    controller: 'AsynchController',
    action: 'unsubscribe',
  },
];
export const progressSocketGrantRoute = {
  method: 'post' as const,
  path: '/:branding/:portal/asynch/socket-token',
  controller: 'AsynchController',
  action: 'subscribe',
};

// Application entry points and independently mounted transports
export const pageRootRoute = { method: 'all', path: '/' } as const;
export const csrfTokenRoute = { method: 'get', path: '/csrfToken' } as const;
export const applicationProbePaths = ['/healthz', '/readyz'] as const;
export const progressSocketPath = '/portal-socket.io';

// Public API declaration order is shared by routing and generated documents.
export const coreApiRouteGroups = [
  recordApiRoutes,
  recordSchemaApiRoutes,
  userApiRoutes,
  searchApiRoutes,
  formApiRoutes,
  harvestRunApiRoutes,
  vocabularyApiRoutes,
  figshareVocabularyApiRoutes,
  figshareCrosswalkApiRoutes,
  recordTypeApiRoutes,
  adminApiRoutes,
  appConfigApiRoutes,
  brandingApiRoutes,
  dashboardConfigApiRoutes,
  translationApiRoutes,
  reportsApiRoutes,
  integrationAuditApiRoutes,
  exportApiRoutes,
  notificationApiRoutes,
  namedQueryApiRoutes,
  siemApiRoutes,
] as const;
