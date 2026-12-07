import { BadRequestException, NotFoundException } from '@nestjs/common';
import { and, eq, gt, max, sql } from 'drizzle-orm';
import type { Database } from '@/modules/db/db.module.js';
import {
  quizLevel,
  quizRound,
  quizQuestion,
} from '@/modules/db/schema/index.js';
import {
  QuizHierarchy,
  type QuizScope,
  type QuizTransaction,
} from './quiz-hierarchy.js';

type Collection = typeof quizLevel | typeof quizRound | typeof quizQuestion;
type ParentColumn =
  | typeof quizLevel.quizId
  | typeof quizRound.levelId
  | typeof quizQuestion.roundId;

export abstract class OrderedQuizCollection<Path extends QuizScope> {
  protected readonly _hierarchy: QuizHierarchy;

  protected constructor(
    db: Database,
    private readonly _table: Collection,
    private readonly _parentColumn: ParentColumn,
  ) {
    this._hierarchy = new QuizHierarchy(db);
  }

  list(path: Path) {
    return this._hierarchy.within(path, 'share', (tx, parentId) =>
      tx
        .select()
        .from(this._table)
        .where(eq(this._parentColumn, parentId))
        .orderBy(this._table.order),
    );
  }

  get(path: Path, id: string) {
    return this._hierarchy.within(path, 'share', async (tx, parentId) => {
      const rows = await tx
        .select()
        .from(this._table)
        .where(this._item(parentId, id));
      return this._requireItem(rows);
    });
  }

  remove(path: Path, id: string) {
    return this._hierarchy.within(path, 'update', async (tx, parentId) => {
      const rows = await tx
        .delete(this._table)
        .where(this._item(parentId, id))
        .returning({ order: this._table.order });
      const { order } = this._requireItem(rows);
      await tx
        .update(this._table)
        .set({ order: sql`${this._table.order} - 1` })
        .where(
          and(eq(this._parentColumn, parentId), gt(this._table.order, order)),
        );
    });
  }

  reorder(path: Path, ids: string[]) {
    return this._hierarchy.within(path, 'update', async (tx, parentId) => {
      const siblings = await tx
        .select({ id: this._table.id })
        .from(this._table)
        .where(eq(this._parentColumn, parentId));
      const requested = new Set(ids);
      if (
        requested.size !== ids.length ||
        siblings.length !== ids.length ||
        siblings.some(({ id }) => !requested.has(id))
      ) {
        throw new BadRequestException(
          'Provide every item in this collection exactly once',
        );
      }
      if (ids.length) {
        await tx
          .update(this._table)
          .set({ order: sql`ordering.ordinality - 1` })
          .from(
            sql`unnest(${sql.param(ids)}::uuid[]) with ordinality as ordering(id, ordinality)`,
          )
          .where(
            and(
              eq(this._parentColumn, parentId),
              eq(this._table.id, sql`ordering.id`),
            ),
          );
      }
    });
  }

  protected async _append<T>(
    path: Path,
    insert: (
      tx: QuizTransaction,
      parentId: string,
      order: number,
    ) => Promise<T[]>,
  ) {
    const [created] = await this._appendMany(path, insert);
    return created;
  }

  protected _appendMany<T>(
    path: Path,
    insert: (
      tx: QuizTransaction,
      parentId: string,
      order: number,
    ) => Promise<T[]>,
  ) {
    return this._hierarchy.within(path, 'update', async (tx, parentId) => {
      const [last] = await tx
        .select({ order: max(this._table.order) })
        .from(this._table)
        .where(eq(this._parentColumn, parentId));
      return insert(tx, parentId, (last.order ?? -1) + 1);
    });
  }

  protected _edit<T>(
    path: Path,
    id: string,
    update: (
      tx: QuizTransaction,
      filter: ReturnType<typeof and>,
    ) => Promise<T[]>,
  ) {
    return this._hierarchy.within(path, 'update', async (tx, parentId) =>
      this._requireItem(await update(tx, this._item(parentId, id))),
    );
  }

  private _item(parentId: string, id: string) {
    return and(eq(this._parentColumn, parentId), eq(this._table.id, id));
  }

  private _requireItem<T>(rows: T[]): T {
    if (!rows.length) throw new NotFoundException('Quiz setup item not found');
    return rows[0];
  }
}
