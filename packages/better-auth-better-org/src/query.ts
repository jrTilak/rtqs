import { z } from 'zod';

const field = z.enum([
  'id',
  'organizationId',
  'userId',
  'role',
  'createdAt',
  'name',
  'email',
]);
const operator = z.enum([
  'eq',
  'ne',
  'lt',
  'lte',
  'gt',
  'gte',
  'in',
  'not_in',
  'contains',
  'icontains',
  'starts_with',
  'ends_with',
]);
const paginationValue = z
  .union([z.string().regex(/^\d+$/), z.number()])
  .pipe(z.coerce.number<string | number>().int().nonnegative());
export const querySchema = z.object({
  organizationId: z.string().optional(),
  organizationSlug: z.string().optional(),
  limit: paginationValue.optional(),
  offset: paginationValue.optional(),
  page: paginationValue.pipe(z.number().positive()).optional(),
  role: z.string().min(1).optional(),
  sortBy: field.optional(),
  sortDirection: z.enum(['asc', 'desc']).optional(),
  filterField: z.union([field, z.array(field).nonempty()]).optional(),
  filterOperator: operator.optional(),
  filterValue: z
    .union([
      z.string(),
      z.number(),
      z.boolean(),
      z.array(z.string()),
      z.array(z.number()),
    ])
    .optional(),
});

export type MemberSearchQuery = z.infer<typeof querySchema>;
