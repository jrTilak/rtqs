import { Module } from '@nestjs/common';
import { EnvModule } from '@/modules/env/env.module.js';
import { DbModule } from '@/modules/db/db.module.js';
import { AuthModule } from '@/modules/auth/auth.module.js';
import { OrganizationModule } from '@/modules/organization/organization.module.js';

@Module({
  imports: [EnvModule, DbModule, AuthModule, OrganizationModule],
})
export class AppModule {}
