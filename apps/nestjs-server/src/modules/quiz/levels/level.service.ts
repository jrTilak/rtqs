import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '@/modules/db/db.module.js';
import { quizLevel } from '@/modules/db/schema/index.js';
import type { QuizPathDto } from '../dto/quiz-setup.dto.js';
import { OrderedQuizCollection } from '../ordered-quiz-collection.js';
import type { CreateLevelDto } from './dto/create-level.dto.js';
import type { UpdateLevelDto } from './dto/update-level.dto.js';

@Injectable()
export class LevelService extends OrderedQuizCollection<QuizPathDto> {
  constructor(@InjectDrizzle() db: Database) {
    super(db, quizLevel, quizLevel.quizId);
  }

  create(path: QuizPathDto, input: CreateLevelDto) {
    return this._append(path, (tx, quizId, order) =>
      tx
        .insert(quizLevel)
        .values({ ...input, quizId, order })
        .returning(),
    );
  }

  update(path: QuizPathDto, id: string, input: UpdateLevelDto) {
    return this._edit(path, id, (tx, filter) =>
      tx.update(quizLevel).set(input).where(filter).returning(),
    );
  }
}
