import { MailQueueName } from '@/modules/mail/const.js';
import { Logger, Module } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import { magicLink, organization, testUtils } from 'better-auth/plugins';
import type { Database } from '@/modules/db/db.module.js';
import { EnvService } from '@/modules/env/env.service.js';
import { organizationAccess } from '@/modules/organization/organization-access.js';
import { invitationMailHooks } from './invitation-mail-hooks.js';
import { MailModule } from '@/modules/mail/mail.module.js';
import { MailService } from '@/modules/mail/mail.service.js';
import * as schema from '@/modules/db/schema/index.js';

const authLogger = new Logger('BetterAuth');

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      imports: [MailModule],
      inject: [getDrizzleToken(), EnvService, MailService],
      useFactory: (db: Database, env: EnvService, mail: MailService) => ({
        auth: betterAuth({
          baseURL: env.get('SERVER_BASE_URL'),
          secret: env.get('BETTER_AUTH_SECRET'),
          trustedOrigins: [new URL(env.get('CLIENT_BASE_URL') ?? env.get('SERVER_BASE_URL')).origin],
          disabledPaths: [
            '/sign-in/social',
            '/link-social',
            '/get-access-token',
            '/refresh-token',
            '/account-info',
          ],
          hooks: invitationMailHooks(db, env, mail),
          logger: {
            log(level, message, ...args) {
              authLogger[level === 'info' ? 'log' : level](message, ...args);
            },
          },
          database: drizzleAdapter(db, { provider: 'pg', schema }),
          plugins: [
            organization(organizationAccess),
            magicLink({
              storeToken: 'hashed',
              sendMagicLink: async ({ email, url }) => {
                try {
                  await mail.send(
                    {
                      to: email,
                      subject: 'Your RTQS sign-in link',
                      text: `Sign in to RTQS using this link:\n\n${url}`,
                    },
                    { queue: MailQueueName.HighPriority },
                  );
                } catch {
                  throw new APIError('BAD_GATEWAY', {
                    message:
                      'Couldn’t send your sign-in link. Please try again.',
                  });
                }
              },
            }),
            ...(process.env.NODE_ENV === 'test' ? [testUtils()] : []),
          ],
        }),
      }),
    }),
  ],
})
export class AuthModule {}
