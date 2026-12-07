import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, sql } from 'drizzle-orm';
import type { Database } from '@/modules/db/db.module.js';
import { quiz } from '@/modules/db/schema/index.js';
import type { CreateQuizDto } from './dto/create-quiz.dto.js';
import type { UpdateQuizDto } from './dto/update-quiz.dto.js';

@Injectable()
export class QuizService {
  private readonly _quizFields = {
    id: quiz.id,
    organizationId: quiz.organizationId,
    title: quiz.title,
    description: quiz.description,
    status: quiz.status,
    createdAt: quiz.createdAt,
    updatedAt: quiz.updatedAt,
  };

  constructor(@InjectDrizzle() private readonly _db: Database) {}

  async create(organizationId: string, input: CreateQuizDto) {
    const [created] = await this._db
      .insert(quiz)
      .values({ ...input, organizationId })
      .returning(this._quizFields);
    return created;
  }

  list(organizationId: string) {
    return this._db
      .select(this._quizFields)
      .from(quiz)
      .where(eq(quiz.organizationId, organizationId))
      .orderBy(desc(quiz.createdAt), desc(quiz.id));
  }

  async get(organizationId: string, quizId: string) {
    return this._requireQuiz(
      await this._db
        .select(this._quizFields)
        .from(quiz)
        .where(this._quizInOrganization(organizationId, quizId)),
    );
  }

  async update(organizationId: string, quizId: string, input: UpdateQuizDto) {
    return this._requireQuiz(
      await this._db
        .update(quiz)
        .set({ ...input, updatedAt: sql`now()` })
        .where(this._quizInOrganization(organizationId, quizId))
        .returning(this._quizFields),
    );
  }

  async remove(organizationId: string, quizId: string) {
    this._requireQuiz(
      await this._db
        .delete(quiz)
        .where(this._quizInOrganization(organizationId, quizId))
        .returning({ id: quiz.id }),
    );
  }

  private _quizInOrganization(organizationId: string, quizId: string) {
    return and(eq(quiz.organizationId, organizationId), eq(quiz.id, quizId));
  }

  private _requireQuiz<T>(rows: T[]): T {
    if (!rows.length) throw new NotFoundException('Quiz not found');
    return rows[0];
  }
}
