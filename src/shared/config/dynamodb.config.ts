import { registerAs } from '@nestjs/config';
import { AppStage } from './environment.validation';

export interface DynamoDbTablesConfig {
  readonly auth: string;
}

export interface DynamoDbConfig {
  readonly stage: AppStage;
  readonly region: string;
  readonly tables: DynamoDbTablesConfig;
}

export const dynamodbConfig = registerAs('dynamodb', (): DynamoDbConfig => ({
  stage: (process.env.APP_STAGE as AppStage | undefined) ?? AppStage.DEV,
  region: process.env.AWS_REGION ?? 'us-east-1',
  tables: {
    auth: process.env.DYNAMODB_AUTH_TABLE_NAME ?? 'inkly_DEV',
  },
}));
