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
import { MailModule } from '@/modules/mail/mail.module.js';
import { MailService } from '@/modules/mail/mail.service.js';
import { MailTemplateService } from '@/modules/mail/mail-template.service.js';
import * as schema from '@/modules/db/schema/index.js';
import { OrganizationMemberSearchPlugin } from '@jrtilak/better-auth-better-org/server';

const authLogger = new Logger('BetterAuth');

@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      imports: [MailModule],
      inject: [getDrizzleToken(), EnvService, MailService, MailTemplateService],
      useFactory: (
        db: Database,
        env: EnvService,
        mail: MailService,
        templates: MailTemplateService,
      ) => ({
        auth: betterAuth({
          appName: env.get('APP_NAME'),
          baseURL: env.get('SERVER_BASE_URL'),
          secret: env.get('BETTER_AUTH_SECRET'),
          trustedOrigins: [new URL(env.get('WEB_CLIENT_BASE_URL')).origin],
          disabledPaths: [
            '/sign-in/social',
            '/link-social',
            '/get-access-token',
            '/refresh-token',
            '/account-info',
          ],
          logger: {
            log(level, message, ...args) {
              authLogger[level === 'info' ? 'log' : level](message, ...args);
            },
          },
          database: drizzleAdapter(db, { provider: 'pg', schema }),
          plugins: [
            organization({
              ...organizationAccess,
              async sendInvitationEmail({ id, email, organization }) {
                const url = new URL(
                  `/invitation/org/${encodeURIComponent(id)}`,
                  env.get('WEB_CLIENT_BASE_URL'),
                );
                await mail.send(
                  {
                    to: email,
                    ...templates.renderMessage('organization-invitation', {
                      appName: env.get('APP_NAME'),
                      organizationName: organization.name,
                      url: url.href,
                    }),
                  },
                  {
                    queue: MailQueueName.Regular,
                    template: 'organization-invitation',
                  },
                );
              },
            }),
            new OrganizationMemberSearchPlugin(db, schema),
            magicLink({
              storeToken: 'hashed',
              sendMagicLink: async ({ email, url }) => {
                try {
                  await mail.send(
                    {
                      to: email,
                      ...templates.renderMessage('magic-link', {
                        appName: env.get('APP_NAME'),
                        url,
                      }),
                    },
                    {
                      queue: MailQueueName.HighPriority,
                      template: 'magic-link',
                    },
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
