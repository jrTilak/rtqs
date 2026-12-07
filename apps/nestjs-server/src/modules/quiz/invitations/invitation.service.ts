import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { fromDrizzle } from 'pg-boss';
import type { Database } from '@/modules/db/db.module.js';
import {
  levelInvitation,
  quizInvitation,
  roundInvitation,
} from '@/modules/db/schema/index.js';
import { EnvService } from '@/modules/env/env.service.js';
import { MailService } from '@/modules/mail/mail.service.js';
import { MailTemplateService } from '@/modules/mail/mail-template.service.js';
import { MailQueueName } from '@/modules/mail/const.js';
import {
  QuizHierarchy,
  type QuizScope,
  type QuizTransaction,
} from '../quiz-hierarchy.js';

@Injectable()
export class InvitationService {
  private readonly _hierarchy: QuizHierarchy;

  constructor(
    @InjectDrizzle() db: Database,
    @Inject(MailService) private readonly _mail: MailService,
    @Inject(MailTemplateService)
    private readonly _templates: MailTemplateService,
    @Inject(EnvService) private readonly _env: EnvService,
  ) {
    this._hierarchy = new QuizHierarchy(db);
  }

  invite(path: QuizScope, emails: string[]) {
    const { table, scope } = this._target(path);
    return this._hierarchy.within(
      path,
      'update',
      async (tx, targetId, title) => {
        const inserted = await tx
          .insert(table)
          .values(emails.map((email) => ({ targetId, email })))
          .onConflictDoNothing()
          .returning({ email: table.email });
        if (inserted.length) {
          const message = this._templates.renderMessage('quiz-invitation', {
            appName: this._env.get('APP_NAME'),
            title,
            scope,
            loginUrl: new URL(
              '/auth/login',
              this._env.get('WEB_CLIENT_BASE_URL'),
            ).href,
            invitationUrl: new URL(
              this._participationPath(path),
              this._env.get('SERVER_BASE_URL'),
            ).href,
          });
          const db = fromDrizzle(tx, sql);
          for (const { email } of inserted) {
            await this._mail.send(
              { to: email, ...message },
              { queue: MailQueueName.Regular, template: 'quiz-invitation', db },
            );
          }
        }
        return tx
          .select()
          .from(table)
          .where(
            and(eq(table.targetId, targetId), inArray(table.email, emails)),
          )
          .orderBy(table.email);
      },
    );
  }

  list(path: QuizScope) {
    const { table } = this._target(path);
    return this._hierarchy.within(path, 'share', (tx, targetId) =>
      tx
        .select()
        .from(table)
        .where(eq(table.targetId, targetId))
        .orderBy(table.email),
    );
  }

  revoke(path: QuizScope, emails: string[]) {
    const { table } = this._target(path);
    return this._hierarchy.within(path, 'update', async (tx, targetId) => {
      await tx
        .delete(table)
        .where(and(eq(table.targetId, targetId), inArray(table.email, emails)));
    });
  }

  participation(path: QuizScope, user: UserSession['user']) {
    const email = this._verifiedEmail(user);
    return this._hierarchy.within(
      path,
      'share',
      async (tx, targetId, title) => {
        const invitation = await this._requireInvitations(tx, path, email);
        return { targetId, title, email, joinedAt: invitation.joinedAt };
      },
    );
  }

  join(path: QuizScope, user: UserSession['user']) {
    const email = this._verifiedEmail(user);
    return this._hierarchy.within(
      path,
      'update',
      async (tx, targetId, title) => {
        const invitation = await this._requireInvitations(tx, path, email);
        const { table } = this._target(path);
        let { joinedAt } = invitation;
        if (!joinedAt) {
          const [joined] = await tx
            .update(table)
            .set({ joinedAt: sql`now()` })
            .where(and(eq(table.targetId, targetId), eq(table.email, email)))
            .returning({ joinedAt: table.joinedAt });
          joinedAt = joined.joinedAt;
        }
        return { targetId, title, email, joinedAt };
      },
    );
  }

  private _target(path: QuizScope) {
    if ('roundId' in path) return { table: roundInvitation, scope: 'round' };
    if ('levelId' in path) return { table: levelInvitation, scope: 'level' };
    return { table: quizInvitation, scope: 'quiz' };
  }

  private _verifiedEmail(user: UserSession['user']) {
    if (!user.emailVerified)
      throw new ForbiddenException('Verify your email before joining');
    return user.email.trim().toLowerCase();
  }

  private async _requireInvitations(
    tx: QuizTransaction,
    path: QuizScope,
    email: string,
  ) {
    let invitation = await this._requireInvitation(
      tx,
      quizInvitation,
      path.quizId,
      email,
    );
    if ('levelId' in path) {
      invitation = await this._requireInvitation(
        tx,
        levelInvitation,
        path.levelId,
        email,
      );
    }
    if ('roundId' in path) {
      invitation = await this._requireInvitation(
        tx,
        roundInvitation,
        path.roundId,
        email,
      );
    }
    return invitation;
  }

  private async _requireInvitation(
    tx: QuizTransaction,
    table:
      | typeof quizInvitation
      | typeof levelInvitation
      | typeof roundInvitation,
    targetId: string,
    email: string,
  ) {
    const [invitation] = await tx
      .select({ joinedAt: table.joinedAt })
      .from(table)
      .where(and(eq(table.targetId, targetId), eq(table.email, email)));
    if (!invitation)
      throw new ForbiddenException('Missing a required invitation');
    return invitation;
  }

  private _participationPath(path: QuizScope) {
    let url =
      '/api/organizations/' +
      encodeURIComponent(path.organizationId) +
      '/quizzes/' +
      path.quizId;
    if ('levelId' in path) url += '/levels/' + path.levelId;
    if ('roundId' in path) url += '/rounds/' + path.roundId;
    return url + '/participation';
  }
}
