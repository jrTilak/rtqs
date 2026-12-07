import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '@/modules/db/db.module.js';
import { quizRound } from '@/modules/db/schema/index.js';
import type { LevelPathDto } from '../dto/quiz-setup.dto.js';
import { OrderedQuizCollection } from '../ordered-quiz-collection.js';
import type { CreateRoundDto } from './dto/create-round.dto.js';
import type { UpdateRoundDto } from './dto/update-round.dto.js';

@Injectable()
export class RoundService extends OrderedQuizCollection<LevelPathDto> {
  constructor(@InjectDrizzle() db: Database) {
    super(db, quizRound, quizRound.levelId);
  }

  create(path: LevelPathDto, input: CreateRoundDto) {
    return this._append(path, (tx, levelId, order) =>
      tx
        .insert(quizRound)
        .values({ ...input, levelId, order })
        .returning(),
    );
  }

  update(path: LevelPathDto, id: string, input: UpdateRoundDto) {
    return this._edit(path, id, (tx, filter) =>
      tx.update(quizRound).set(input).where(filter).returning(),
    );
  }
}
