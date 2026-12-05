import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module.js';
import { EnvService } from '@/modules/env/env.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.enableShutdownHooks();
  const env = app.get(EnvService);
  await app.listen(env.get('PORT'));
}
await bootstrap();
