import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DomainExceptionFilter } from './filters/domain-exception.filter';
import cookieParser from 'cookie-parser';

export function configureApplication(
  app: INestApplication,
  configService: ConfigService,
): void {
  app.setGlobalPrefix(configService.getOrThrow<string>('app.apiPrefix'));
  app.use(cookieParser());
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
