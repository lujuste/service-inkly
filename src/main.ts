import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { configureApplication } from '@shared/infrastructure/http/configure-application';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  configureApplication(app, configService);

  const port = configService.getOrThrow<number>('app.port');
  await app.listen(port);
}

void bootstrap();
