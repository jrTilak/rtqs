import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, getTableColumns, inArray, sql } from 'drizzle-orm';
import type { UpdateQuestionsDto } from './dto/bulk-questions.dto.js';
import type { Database } from '@/modules/db/db.module.js';
import { quizQuestion } from '@/modules/db/schema/index.js';
import type { RoundPathDto } from '../dto/quiz-setup.dto.js';
import { OrderedQuizCollection } from '../ordered-quiz-collection.js';
import type { CreateQuestionDto } from './dto/create-question.dto.js';
import type { UpdateQuestionDto } from './dto/update-question.dto.js';

@Injectable()
export class QuestionService extends OrderedQuizCollection<RoundPathDto> {
  constructor(@InjectDrizzle() db: Database) {
    super(db, quizQuestion, quizQuestion.roundId);
  }

  async create(path: RoundPathDto, input: CreateQuestionDto) {
    const [created] = await this.createMany(path, [input]);
    return created;
  }

  async createMany(path: RoundPathDto, questions: CreateQuestionDto[]) {
    const created = await this._appendMany(path, (tx, roundId, start) =>
      tx
        .insert(quizQuestion)
        .values(
          questions.map((question, index) => ({
            ...question,
            roundId,
            order: start + index,
          })),
        )
        .returning(),
    );
    return created.sort((left, right) => left.order - right.order);
  }

  update(path: RoundPathDto, id: string, input: UpdateQuestionDto) {
    return this._edit(path, id, (tx, filter) =>
      tx.update(quizQuestion).set(input).where(filter).returning(),
    );
  }

  updateMany(path: RoundPathDto, questions: UpdateQuestionsDto['questions']) {
    return this._hierarchy.within(path, 'update', async (tx, roundId) => {
      const ids = questions.map(({ id }) => id);
      const prompts = questions.map(({ prompt }) => prompt);
      const updated = await tx
        .update(quizQuestion)
        .set({ prompt: sql`edits.prompt` })
        .from(
          sql`unnest(${sql.param(ids)}::uuid[], ${sql.param(prompts)}::text[]) as edits(id, prompt)`,
        )
        .where(
          and(
            eq(quizQuestion.roundId, roundId),
            eq(quizQuestion.id, sql`edits.id`),
          ),
        )
        .returning(getTableColumns(quizQuestion));
      this._requireAllQuestions(updated.length, ids.length);
      return updated.sort((left, right) => left.order - right.order);
    });
  }

  removeMany(path: RoundPathDto, ids: string[]) {
    return this._hierarchy.within(path, 'update', async (tx, roundId) => {
      const removed = await tx
        .delete(quizQuestion)
        .where(
          and(eq(quizQuestion.roundId, roundId), inArray(quizQuestion.id, ids)),
        )
        .returning({ id: quizQuestion.id });
      this._requireAllQuestions(removed.length, ids.length);

      const remaining = tx
        .select({
          id: quizQuestion.id,
          nextOrder:
            sql<number>`row_number() over (order by ${quizQuestion.order}) - 1`.as(
              'next_order',
            ),
        })
        .from(quizQuestion)
        .where(eq(quizQuestion.roundId, roundId))
        .as('remaining');
      await tx
        .update(quizQuestion)
        .set({ order: sql`remaining.next_order` })
        .from(remaining)
        .where(eq(quizQuestion.id, remaining.id));
    });
  }

  private _requireAllQuestions(found: number, requested: number) {
    if (found !== requested)
      throw new NotFoundException(
        'One or more questions were not found in this round',
      );
  }
}
