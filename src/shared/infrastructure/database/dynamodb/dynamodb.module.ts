import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { dynamoDbDocumentClientProvider } from './dynamodb-client.provider';
import { DYNAMODB_DOCUMENT_CLIENT } from './dynamodb.constants';

@Module({
  imports: [ConfigModule],
  providers: [dynamoDbDocumentClientProvider],
  exports: [DYNAMODB_DOCUMENT_CLIENT],
})
export class DynamoDbModule {}
