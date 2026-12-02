process.env.TZ = 'Asia/Jakarta';

import { join } from 'node:path';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
    { bufferLogs: true },
  );

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port', 9000);
  const corsOrigins = configService.get<string[]>('cors.origins', ['http://localhost:4200']);

  await app.register(multipart, {
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 20,
    },
  });

  await app.register(fastifyStatic, {
    root: join(process.cwd(), 'uploads'),
    prefix: '/uploads/',
    decorateReply: false,
  });

  app.useLogger(app.get(Logger));

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    allowedHeaders: ['Content-Type', 'token', 'refresh_token', 'Authorization', 'Accept-Language'],
  });

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  if (configService.get<string>('nodeEnv') !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Lintas Fleet API')
      .setDescription('Lintas Fleet — Tyre & Fleet Management System API')
      .setVersion('1.0')
      .addApiKey({ type: 'apiKey', name: 'token', in: 'header' }, 'token')
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/v1/docs', app, document);
  }

  app.enableShutdownHooks();

  await app.listen(port, '0.0.0.0');
  const logger = app.get(Logger);
  logger.log(`Application running on port ${port}`);
}

bootstrap();
