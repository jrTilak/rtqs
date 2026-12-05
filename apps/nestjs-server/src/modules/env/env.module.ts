import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { appEnvSchema } from './dto/env.dto.js';
import { EnvService } from './env.service.js';

@Global()
@Module({
  imports: [ConfigModule.forRoot({ validationSchema: appEnvSchema })],
  providers: [EnvService],
  exports: [EnvService],
})
export class EnvModule {}
