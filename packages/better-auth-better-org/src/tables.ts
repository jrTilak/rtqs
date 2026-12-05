import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';

type TextColumn = AnyPgColumn<{ data: string; notNull: true }>;

/** Drizzle tables and columns used to authorize and search organization memberships. */
export interface MemberSearchTables {
  organization: PgTable & { id: TextColumn; slug: TextColumn };
  member: PgTable & {
    id: TextColumn;
    organizationId: TextColumn;
    userId: TextColumn;
    role: TextColumn;
    createdAt: AnyPgColumn<{ data: Date; notNull: true }>;
  };
  user: PgTable & {
    id: TextColumn;
    name: TextColumn;
    email: TextColumn;
    image: AnyPgColumn<{ data: string }>;
  };
}
