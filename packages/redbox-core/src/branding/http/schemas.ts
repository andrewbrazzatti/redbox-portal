import { integerField, objectField, stringField } from '../../api-routes/schemas/common.js';
import {
  brandingReferenceSchema,
  dateTimeSchema,
  jsonObjectSchema,
  withOpenApi,
} from '../../api-routes/schemas/responseFields.js';
import { brandingConfigSchema } from '../../api-routes/schemas/responses.js';
import { z } from '../../api-routes/zod-openapi.js';

export const brandingDraftBody = objectField(
  {
    variables: objectField({}, [], 'Branding variables', true),
    expectedDraftRevision: integerField('Expected draft revision (optimistic concurrency)'),
  },
  ['expectedDraftRevision']
);

export const brandingExpectedRevisionBody = objectField(
  {
    expectedDraftRevision: integerField('Expected draft revision (optimistic concurrency)'),
  },
  ['expectedDraftRevision']
);

export const brandingPublishBody = objectField(
  {
    expectedVersion: integerField('Expected version'),
    expectedDraftRevision: integerField('Expected draft revision (optimistic concurrency)'),
  },
  ['expectedVersion', 'expectedDraftRevision']
);

export const brandingRestoreBody = objectField(
  {
    expectedVersion: integerField('Expected version'),
    expectedDraftRevision: integerField('Expected draft revision (optimistic concurrency)'),
  },
  ['expectedVersion', 'expectedDraftRevision']
);

export const brandingFaceUploadBody = objectField(
  {},
  [],
  'Multipart typeface face upload body (face file plus expectedDraftRevision field)',
  true
);

export const brandingVersionIdParams = objectField(
  {
    branding: stringField('Branding identifier'),
    portal: stringField('Portal identifier'),
    versionId: stringField('Retained branding version row ID'),
  },
  ['branding', 'portal', 'versionId']
);

export const brandingSlotParams = objectField(
  {
    branding: stringField('Branding identifier'),
    portal: stringField('Portal identifier'),
    slot: stringField('Typeface face slot (regular, bold, italic, boldItalic)'),
  },
  ['branding', 'portal', 'slot']
);

export const logoUploadBody = objectField({}, [], 'Multipart logo upload body', true);

export const faviconUploadBody = objectField({}, [], 'Multipart favicon upload body', true);

export const brandingDraftResponseSchema = withOpenApi(
  z.object({
    branding: brandingConfigSchema,
  }),
  { description: 'Saved branding draft response' }
);

export const brandingPreviewResponseSchema = withOpenApi(
  z.object({
    token: z.string(),
    url: z.string(),
    hash: z.string(),
    previewToken: z.string(),
    previewUrl: z.string(),
    branding: brandingConfigSchema.optional(),
  }),
  { description: 'Branding preview response' }
);

export const brandingPublishResponseSchema = withOpenApi(
  z.object({
    version: z.number().int(),
    hash: z.string(),
    idempotent: z.boolean().optional(),
  }),
  { description: 'Branding publish response' }
);

export const brandingRollbackResponseSchema = withOpenApi(
  z.object({
    version: z.number().int(),
    hash: z.string(),
    branding: brandingConfigSchema.nullable(),
  }),
  { description: 'Branding rollback response' }
);

export const brandingLogoResponseSchema = withOpenApi(
  z.object({
    hash: z.string(),
  }),
  { description: 'Branding logo upload response' }
);

export const brandingHistoryRecordSchema = withOpenApi(
  z
    .object({
      branding: brandingReferenceSchema,
      version: z.number().int(),
      hash: z.string(),
      css: z.string().optional(),
      variables: jsonObjectSchema.optional(),
      typeface: jsonObjectSchema.optional(),
      actorId: z.string().optional(),
      actorDisplayName: z.string().optional(),
      restoredFromVersion: z.number().int().optional(),
      dateCreated: dateTimeSchema.optional(),
    })
    .passthrough(),
  { description: 'Branding history entry' }
);

export const brandingTypefaceFaceSchema = withOpenApi(
  z
    .object({
      slot: z.string(),
      sha256: z.string(),
      originalFilename: z.string(),
      sizeBytes: z.number().int(),
      uploadedAt: z.string(),
      inspection: jsonObjectSchema,
      warnings: z.array(z.string()),
    })
    .passthrough(),
  { description: 'Brand typeface face metadata (no font bytes or storage keys)' }
);

export const brandingTypefaceStateSchema = withOpenApi(
  z
    .object({
      mode: z.string(),
      faces: z.object({}).passthrough(),
    })
    .passthrough(),
  { description: 'Brand typeface state (default typography or custom faces)' }
);

export const brandingVersionEntrySchema = withOpenApi(
  z
    .object({
      id: z.string(),
      version: z.number().int(),
      hash: z.string(),
      dateCreated: z.string().optional(),
      actorId: z.string().optional(),
      actorDisplayName: z.string().optional(),
      restoredFromVersion: z.number().int().optional(),
      variables: jsonObjectSchema.optional(),
      typeface: brandingTypefaceStateSchema.optional(),
    })
    .passthrough(),
  { description: 'Retained branding version' }
);

export const brandingAdminStateSchema = withOpenApi(
  z
    .object({
      branding: z.object({ id: z.string(), name: z.string() }).passthrough(),
      active: z
        .object({
          version: z.number().int(),
          hash: z.string(),
          variables: jsonObjectSchema.optional(),
          typeface: brandingTypefaceStateSchema.optional(),
        })
        .passthrough(),
      draft: z
        .object({
          revision: z.number().int(),
          variables: jsonObjectSchema.optional(),
          typeface: brandingTypefaceStateSchema.optional(),
          dirty: z.object({ colours: z.boolean(), typeface: z.boolean() }).passthrough(),
        })
        .passthrough(),
      versions: z.array(brandingVersionEntrySchema),
      limits: z
        .object({
          faceMaxBytes: z.number().int(),
          familyMaxBytes: z.number().int(),
          historyMaxVersions: z.number().int(),
        })
        .passthrough(),
      healthWarnings: z.array(jsonObjectSchema),
    })
    .passthrough(),
  { description: 'Canonical branding Admin state' }
);

export const brandingPublishStateResponseSchema = withOpenApi(
  z
    .object({
      branding: z.object({ id: z.string(), name: z.string() }).passthrough(),
      active: jsonObjectSchema,
      draft: jsonObjectSchema,
      versions: z.array(brandingVersionEntrySchema),
      limits: jsonObjectSchema,
      healthWarnings: z.array(jsonObjectSchema),
      idempotent: z.boolean().optional(),
    })
    .passthrough(),
  { description: 'Branding publish/restore response (complete Admin state)' }
);
