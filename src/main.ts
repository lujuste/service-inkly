import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configureApplication } from './shared/infrastructure/http/configure-application';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  configureApplication(app, configService);

  const port = configService.getOrThrow<number>('app.port');
  await app.listen(port);
}

void bootstrap();
