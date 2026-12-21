import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { DynamoDbConfig } from '@shared/config/dynamodb.config';
import { DYNAMODB_DOCUMENT_CLIENT } from './dynamodb.constants';

export function createDynamoDbDocumentClient(
  configService: ConfigService,
): DynamoDBDocumentClient {
  const config = configService.getOrThrow<DynamoDbConfig>('dynamodb');
  const client = new DynamoDBClient({ region: config.region });

  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
    },
  });
}

export const dynamoDbDocumentClientProvider: FactoryProvider<DynamoDBDocumentClient> =
  {
    provide: DYNAMODB_DOCUMENT_CLIENT,
    inject: [ConfigService],
    useFactory: createDynamoDbDocumentClient,
  };
