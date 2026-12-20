import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HelloModule } from '@modules/hello/hello.module';
import { appConfig } from '@shared/config/app.config';
import { validateEnvironment } from '@shared/config/environment.validation';
import { httpClientConfig } from '@shared/config/http-client.config';
import { AuthModule } from '@modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [appConfig, httpClientConfig],
      validate: validateEnvironment,
    }),
    HelloModule,
    AuthModule,
  ],
})
export class AppModule {}
