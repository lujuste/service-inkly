import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Inject, Injectable } from '@nestjs/common';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import { Session } from '@modules/auth/domain/entities/session.entity';
import {
  type DynamoDbItem,
  InvalidDynamoDbItemError,
  readRequiredInteger,
  readRequiredIsoDate,
  readRequiredString,
} from '@shared/infrastructure/database/dynamodb/dynamodb-item-reader';
import { DYNAMODB_DOCUMENT_CLIENT } from '@shared/infrastructure/database/dynamodb/dynamodb.constants';
import {
  AUTH_DYNAMODB_ENTITY_TYPES,
  AUTH_DYNAMODB_KEYS,
  AUTH_DYNAMODB_TABLE_NAME,
} from './dynamodb-auth.constants';

@Injectable()
export class DynamoDbSessionRepository implements SessionRepositoryPort {
  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly client: DynamoDBDocumentClient,
    @Inject(AUTH_DYNAMODB_TABLE_NAME)
    private readonly tableName: string,
  ) {}

  async save(session: Session): Promise<void> {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          ...this.sessionKey(session.idHash),
          entityType: AUTH_DYNAMODB_ENTITY_TYPES.session,
          idHash: session.idHash,
          userId: session.userId,
          createdAt: session.createdAt.toISOString(),
          expiresAt: Math.ceil(session.expiresAt.getTime() / 1000),
        },
      }),
    );
  }

  async findByIdHash(idHash: string): Promise<Session | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: this.sessionKey(idHash),
        ConsistentRead: true,
      }),
    );

    if (result.Item === undefined) {
      return null;
    }

    const session = this.toDomain(result.Item);

    if (session.idHash !== idHash) {
      throw new InvalidDynamoDbItemError('idHash', `the literal ${idHash}`);
    }

    return session;
  }

  async deleteByIdHash(idHash: string): Promise<void> {
    await this.client.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: this.sessionKey(idHash),
      }),
    );
  }

  private toDomain(item: DynamoDbItem): Session {
    if (
      readRequiredString(item, 'entityType') !==
      AUTH_DYNAMODB_ENTITY_TYPES.session
    ) {
      throw new InvalidDynamoDbItemError(
        'entityType',
        `the literal ${AUTH_DYNAMODB_ENTITY_TYPES.session}`,
      );
    }

    return Session.create({
      idHash: readRequiredString(item, 'idHash'),
      userId: readRequiredString(item, 'userId'),
      createdAt: readRequiredIsoDate(item, 'createdAt'),
      expiresAt: new Date(readRequiredInteger(item, 'expiresAt') * 1000),
    });
  }

  private sessionKey(idHash: string): {
    readonly pk: string;
    readonly sk: string;
  } {
    return {
      pk: `SESSION#${idHash}`,
      sk: AUTH_DYNAMODB_KEYS.sessionSortKey,
    };
  }
}
