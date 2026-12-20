import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DomainExceptionFilter } from './filters/domain-exception.filter';

export function configureApplication(
  app: INestApplication,
  configService: ConfigService,
): void {
  app.setGlobalPrefix(configService.getOrThrow<string>('app.apiPrefix'));
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new DomainExceptionFilter());
  app.enableShutdownHooks();
}
