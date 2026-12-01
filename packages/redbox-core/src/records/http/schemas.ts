import {
  apiErrorResponseSchema,
  objectField,
  recordMutationHeaderFields,
  RECORD_SCHEMA_WRITE_PRECONDITION_HEADER,
  recordSchemaWritePreconditionHeaderField,
  recordSaveFailureResponseSchema,
  recordSaveSuccessResponseSchema,
  recordEntityTagSchema,
  recordPermissionSaveResponseSchema,
  responseField,
  stringField,
} from '../../api-routes/schemas/common.js';

export const recordsBodyFallback = ['body'] as const;

export const recordEntityTagResponseHeaders = {
  ETag: recordEntityTagSchema,
};

export const recordSchemaDiscoveryResponseHeaders = {
  Link: stringField('Immutable caller-effective record schema: rel="describedby"; type="application/schema+json"'),
};

export const recordResponseWithTag = (schema: Parameters<typeof responseField>[0], description: string) => ({
  ...responseField(schema, description),
  headers: recordEntityTagResponseHeaders,
});

export const recordResponseWithTagAndSchemaDiscovery = (
  schema: Parameters<typeof responseField>[0],
  description: string
) => ({
  ...responseField(schema, description),
  headers: { ...recordEntityTagResponseHeaders, ...recordSchemaDiscoveryResponseHeaders },
});

export const recordConcurrencyFailureResponses = {
  409: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record or form-definition conflict'),
  412: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record revision or schema precondition failed'),
  428: recordResponseWithTag(recordSaveFailureResponseSchema, 'Strict record precondition is required'),
};

export const recordPermissionMutationResponses = {
  200: recordResponseWithTag(recordPermissionSaveResponseSchema, 'Record permissions updated'),
  400: recordResponseWithTag(recordSaveFailureResponseSchema, 'Invalid request or record validation failure'),
  403: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record authorization failure'),
  ...recordConcurrencyFailureResponses,
  500: recordResponseWithTag(recordSaveFailureResponseSchema, 'Legacy or system save failure'),
};

export const recordLifecycleMutationResponses = {
  200: recordResponseWithTag(recordSaveSuccessResponseSchema, 'Record lifecycle transition complete'),
  400: recordResponseWithTag(recordSaveFailureResponseSchema, 'Invalid lifecycle concurrency request'),
  403: recordResponseWithTag(recordSaveFailureResponseSchema, 'Record lifecycle authorization failure'),
  404: responseField(apiErrorResponseSchema, 'Record not found in the active brand'),
  ...recordConcurrencyFailureResponses,
  500: recordResponseWithTag(recordSaveFailureResponseSchema, 'Lifecycle persistence outcome is unknown'),
};

export const recordMutationWithSchemaHeaders = objectField({
  ...recordMutationHeaderFields,
  [RECORD_SCHEMA_WRITE_PRECONDITION_HEADER]: recordSchemaWritePreconditionHeaderField,
});

export const recordListLegacyFallbacks = {
  editOnly: recordsBodyFallback,
  recordType: recordsBodyFallback,
  state: recordsBodyFallback,
  start: recordsBodyFallback,
  rows: recordsBodyFallback,
  packageType: recordsBodyFallback,
  sort: recordsBodyFallback,
  filterFields: recordsBodyFallback,
  filter: recordsBodyFallback,
} as const;

export const recordAuditLegacyFallbacks = {
  dateFrom: recordsBodyFallback,
  dateTo: recordsBodyFallback,
} as const;

export const recordDownloadLegacyFallbacks = {
  fileName: recordsBodyFallback,
} as const;
