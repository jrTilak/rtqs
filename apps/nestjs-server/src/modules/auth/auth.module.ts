import { Logger, Module } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { magicLink, organization, testUtils } from 'better-auth/plugins';
import type { Database } from '@/modules/db/db.module.js';
import { EnvService } from '@/modules/env/env.service.js';
import { organizationAccess } from '@/modules/organization/organization-access.js';
import { invitationMailHooks } from './invitation-mail-hooks.js';
import { sendAuthEmail } from './send-auth-email.js';
import * as schema from '@/modules/db/schema/index.js';

const authLogger = new Logger('BetterAuth');

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      inject: [getDrizzleToken(), EnvService],
      useFactory: (db: Database, env: EnvService) => ({
        auth: betterAuth({
          baseURL: env.get('SERVER_BASE_URL'),
          secret: env.get('BETTER_AUTH_SECRET'),
          trustedOrigins: [
            new URL(env.get('CLIENT_BASE_URL') ?? env.get('SERVER_BASE_URL'))
              .origin,
          ],
          disabledPaths: [
            '/sign-in/social',
            '/link-social',
            '/get-access-token',
            '/refresh-token',
            '/account-info',
          ],
          hooks: invitationMailHooks(db, env),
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
                await sendAuthEmail(
                  env.get('MAILPIT_URL'),
                  email,
                  'Your RTQS sign-in link',
                  `Sign in to RTQS using this link:\n\n${url}`,
                );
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
