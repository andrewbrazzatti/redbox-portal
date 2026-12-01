import type { ZodType } from 'zod' with { 'resolution-mode': 'require' };
import { z } from '../zod-openapi.js';

export function withOpenApi<T extends ZodType>(schema: T, metadata: Record<string, unknown>): T {
  return (schema as unknown as { openapi: (metadata: Record<string, unknown>) => T }).openapi(metadata);
}

export const dateTimeSchema = withOpenApi(z.string(), {
  description: 'ISO 8601 date-time string',
  format: 'date-time',
});

export const jsonObjectSchema = withOpenApi(z.object({}).passthrough(), {
  description: 'Arbitrary JSON object',
});

export const brandingReferenceSchema = withOpenApi(z.union([z.string(), z.number()]), {
  description: 'Branding identifier',
});
