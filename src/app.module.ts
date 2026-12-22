import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HelloModule } from '@modules/hello/hello.module';
import { appConfig } from '@shared/config/app.config';
import { dynamodbConfig } from '@shared/config/dynamodb.config';
import { getEnvironmentFilePaths } from '@shared/config/environment-files';
import { validateEnvironment } from '@shared/config/environment.validation';
import { httpClientConfig } from '@shared/config/http-client.config';
import { persistenceConfig } from '@shared/config/persistence.config';
import { AuthModule } from '@modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: getEnvironmentFilePaths(),
      load: [appConfig, httpClientConfig, dynamodbConfig, persistenceConfig],
      validate: validateEnvironment,
    }),
    HelloModule,
    AuthModule,
  ],
})
export class AppModule {}
