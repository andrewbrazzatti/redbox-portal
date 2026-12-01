import {
  arrayField,
  apiErrorResponseSchema,
  objectField,
  responseField,
  stringField,
  numberField,
} from '../../../api-routes/schemas/common.js';
import { z } from '../../../api-routes/zod-openapi.js';
import {
  normalizeSiemConfiguration,
  normalizeSiemDestination,
  normalizeSiemRedaction,
  SIEM_ADAPTER_TYPES,
  SIEM_CATEGORIES,
  SIEM_SEVERITIES,
} from '../../../configmodels/SiemConfiguration.js';

export function validateConfiguration(value: unknown, ctx: z.RefinementCtx): void {
  try {
    normalizeSiemConfiguration(value);
  } catch (error) {
    ctx.addIssue({ code: 'custom', message: error instanceof Error ? error.message : 'Invalid SIEM configuration' });
  }
}
export const destinationSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().optional(),
    enabled: z.boolean().pipe(z.boolean()).optional(),
    adapterType: z.enum(SIEM_ADAPTER_TYPES),
    endpointUrl: z.string(),
    token: z.string().optional(),
    username: z.string().optional(),
    password: z.string().optional(),
    headers: z.record(z.string(), z.string()).optional(),
    timeoutMs: z.number().pipe(z.number()).optional(),
    retry: z
      .object({
        maxAttempts: z.number().pipe(z.number()).optional(),
        retryDelayMs: z.number().pipe(z.number()).optional(),
        retryBackoffMultiplier: z.number().pipe(z.number()).optional(),
      })
      .optional(),
  })
  .superRefine((value, ctx) => {
    try {
      normalizeSiemDestination(value);
    } catch (error) {
      ctx.addIssue({ code: 'custom', message: error instanceof Error ? error.message : 'Invalid destination' });
    }
  });
export const redactionSchema = z
  .object({
    denylistedPaths: z.array(z.string()).optional(),
    maxPayloadBytes: z.number().pipe(z.number()).optional(),
    includeActorEmail: z.boolean().pipe(z.boolean()).optional(),
    includeIpAddress: z.boolean().pipe(z.boolean()).optional(),
    includeUserAgent: z.boolean().pipe(z.boolean()).optional(),
  })
  .superRefine((value, ctx) => {
    try {
      normalizeSiemRedaction(value);
    } catch (error) {
      ctx.addIssue({ code: 'custom', message: error instanceof Error ? error.message : 'Invalid redaction' });
    }
  });
export const configSchema = z
  .object({
    enabled: z.boolean().pipe(z.boolean()).optional(),
    destinations: z.array(destinationSchema).optional(),
    events: z
      .object({
        categories: z.record(z.string(), z.boolean().pipe(z.boolean())).optional(),
        severity: z.record(z.string(), z.enum(SIEM_SEVERITIES)).optional(),
      })
      .optional(),
    redaction: redactionSchema.optional(),
    delivery: z
      .object({
        batchSize: z.number().pipe(z.number()).optional(),
        maxAttempts: z.number().pipe(z.number()).optional(),
        retryDelayMs: z.number().pipe(z.number()).optional(),
        retryBackoffMultiplier: z.number().pipe(z.number()).optional(),
        deadLetterRetentionDays: z.number().pipe(z.number()).optional(),
        nonBlocking: z.boolean().pipe(z.boolean()).optional(),
      })
      .optional(),
  })
  .superRefine(validateConfiguration);
export const testSchema = z.object({ destination: destinationSchema, redaction: redactionSchema.optional() });
export const isoDate = z.string().datetime({ offset: true });

export const errorResponse = responseField(apiErrorResponseSchema, 'Error response');
export const anyObject = objectField({}, [], 'SIEM payload', true);
export const listResponse = objectField(
  {
    rows: arrayField(anyObject),
    total: numberField(),
  },
  ['rows', 'total']
);
export const paginationQuery = {
  limit: z.number().min(1).max(500).refine(Number.isSafeInteger, 'Must be an integer'),
  offset: z.number().min(0).max(Number.MAX_SAFE_INTEGER).refine(Number.isSafeInteger, 'Must be an integer'),
};
export const siemEventsQuery = objectField({
  ...paginationQuery,
  brandId: stringField('Brand identifier filter'),
  eventType: stringField('Event type filter'),
  category: z.enum(SIEM_CATEGORIES),
  severity: z.enum(SIEM_SEVERITIES),
  deliveryState: z.enum(['pending', 'processing', 'partial', 'failed', 'delivered', 'deadLetter', 'ignored']),
  startDate: isoDate,
  endDate: isoDate,
});
export const siemDeliveryStatusQuery = objectField({
  ...paginationQuery,
  brandId: stringField('Brand identifier filter'),
  eventId: stringField('Event identifier filter'),
  destinationId: stringField('Destination identifier filter'),
  status: z.enum(['success', 'failed', 'deadLetter']),
  startDate: isoDate,
  endDate: isoDate,
});
