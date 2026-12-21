import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import type { DynamoDbConfig } from '@shared/config/dynamodb.config';
import { AppStage } from '@shared/config/environment.validation';
import { createDynamoDbDocumentClient } from './dynamodb-client.provider';

describe('dynamoDbDocumentClientProvider', () => {
  it('creates a document client from the validated DynamoDB config', () => {
    const config: DynamoDbConfig = {
      stage: AppStage.DEV,
      region: 'us-east-1',
      tables: { auth: 'inkly_DEV' },
    };
    const getOrThrow = jest.fn().mockReturnValue(config);
    const configService = { getOrThrow } as unknown as ConfigService;
    const client = createDynamoDbDocumentClient(configService);

    expect(client).toBeInstanceOf(DynamoDBDocumentClient);
    expect(getOrThrow).toHaveBeenCalledWith('dynamodb');
    client.destroy();
  });
});
