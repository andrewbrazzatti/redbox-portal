import { field } from '@prisma/orm-postgres/contract-builder';

export const referenceFields = () => ({
  id: field.text().column('_id').id(),
  createdAt: field.text().optional(),
  updatedAt: field.text().optional(),
});

export const text = () => field.text();
export const number = () => field.float();
export const date = () => field.temporal.timestamptzJsDate();
