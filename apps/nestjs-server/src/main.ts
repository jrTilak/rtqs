import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import morgan from 'morgan';
import type { Request, Response } from 'express';
import { AppModule } from '@/app.module.js';
import { EnvService } from '@/modules/env/env.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    bufferLogs: true,
  });
  app.enableShutdownHooks();
  const env = app.get(EnvService);
  app.useLogger([env.get('LOG_LEVEL')]);
  if (Logger.isLevelEnabled('debug')) {
    const logger = new Logger('HTTP');
    app.use(
      morgan<Request, Response>(
        (tokens, req, res) =>
          `${req.method} ${req.path} ${tokens.status(req, res) ?? '-'}`,
        { stream: { write: (line) => logger.debug(line.trimEnd()) } },
      ),
    );
  }
  await app.listen(env.get('PORT'));
  new Logger('Bootstrap').log(
    `HTTP server listening on port ${app.getHttpServer().address().port}`,
  );
}
await bootstrap();
