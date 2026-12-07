import { NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import type { Database } from '@/modules/db/db.module.js';
import { quiz, quizLevel, quizRound } from '@/modules/db/schema/index.js';
import type {
  QuizPathDto,
  LevelPathDto,
  RoundPathDto,
} from './dto/quiz-setup.dto.js';

export type QuizScope = QuizPathDto | LevelPathDto | RoundPathDto;
export type QuizTransaction = Parameters<
  Parameters<Database['transaction']>[0]
>[0];

export class QuizHierarchy {
  constructor(private readonly _db: Database) {}

  within<T>(
    path: QuizScope,
    lock: 'share' | 'update',
    operation: (
      tx: QuizTransaction,
      targetId: string,
      title: string,
    ) => Promise<T>,
  ) {
    return this._db.transaction(async (tx) => {
      // All mutations lock the quiz first, including invitation changes and joins.
      let target = this._requireTarget(
        await tx
          .select({ id: quiz.id, title: quiz.title })
          .from(quiz)
          .where(
            and(
              eq(quiz.organizationId, path.organizationId),
              eq(quiz.id, path.quizId),
            ),
          )
          .for(lock),
      );
      if ('levelId' in path) {
        target = this._requireTarget(
          await tx
            .select({ id: quizLevel.id, title: quizLevel.title })
            .from(quizLevel)
            .where(
              and(
                eq(quizLevel.quizId, path.quizId),
                eq(quizLevel.id, path.levelId),
              ),
            ),
        );
      }
      if ('roundId' in path) {
        target = this._requireTarget(
          await tx
            .select({ id: quizRound.id, title: quizRound.title })
            .from(quizRound)
            .where(
              and(
                eq(quizRound.levelId, path.levelId),
                eq(quizRound.id, path.roundId),
              ),
            ),
        );
      }
      return operation(tx, target.id, target.title);
    });
  }

  private _requireTarget<T>(rows: T[]): T {
    if (!rows.length) throw new NotFoundException('Quiz setup item not found');
    return rows[0];
  }
}
