import { TransactionCanceledException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { Inject, Injectable } from '@nestjs/common';
import { UserRepositoryPort } from '@modules/auth/application/ports/out/user.repository.port';
import { User } from '@modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import {
  type DynamoDbItem,
  InvalidDynamoDbItemError,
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
export class DynamoDbUserRepository implements UserRepositoryPort {
  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly client: DynamoDBDocumentClient,
    @Inject(AUTH_DYNAMODB_TABLE_NAME)
    private readonly tableName: string,
  ) {}

  async findById(userId: string): Promise<User | null> {
    const userProfile = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: this.userProfileKey(userId),
        ConsistentRead: false,
      }),
    );

    if (!userProfile.Item) {
      return null;
    }

    const user = this.toDomain(userProfile.Item);

    if (user.id !== userId) {
      throw new InvalidDynamoDbItemError('id', `the literal ${userId}`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalizedEmail = User.normalizeEmail(email);
    const emailLookup = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: this.emailLookupKey(normalizedEmail),
        ConsistentRead: true,
      }),
    );

    if (!emailLookup.Item) {
      return null;
    }

    this.ensureEntityType(emailLookup.Item, AUTH_DYNAMODB_ENTITY_TYPES.email);
    const userId = readRequiredString(emailLookup.Item, 'userId');
    const userProfile = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: this.userProfileKey(userId),
        ConsistentRead: true,
      }),
    );

    if (!userProfile.Item) {
      throw new InvalidDynamoDbItemError(
        `USER#${userId}`,
        'an existing user profile',
      );
    }

    const user = this.toDomain(userProfile.Item);

    if (user.id !== userId) {
      throw new InvalidDynamoDbItemError('id', `the literal ${userId}`);
    }

    if (user.email !== normalizedEmail) {
      throw new InvalidDynamoDbItemError(
        'email',
        `the literal ${normalizedEmail}`,
      );
    }

    return user;
  }

  async create(user: User): Promise<void> {
    const normalizedEmail = User.normalizeEmail(user.email);

    try {
      await this.client.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName: this.tableName,
                Item: {
                  ...this.emailLookupKey(normalizedEmail),
                  entityType: AUTH_DYNAMODB_ENTITY_TYPES.email,
                  userId: user.id,
                },
                ConditionExpression:
                  'attribute_not_exists(#pk) AND attribute_not_exists(#sk)',
                ExpressionAttributeNames: {
                  '#pk': 'pk',
                  '#sk': 'sk',
                },
              },
            },
            {
              Put: {
                TableName: this.tableName,
                Item: {
                  ...this.userProfileKey(user.id),
                  entityType: AUTH_DYNAMODB_ENTITY_TYPES.user,
                  id: user.id,
                  name: user.name,
                  email: normalizedEmail,
                  passwordHash: user.passwordHash,
                  createdAt: user.createdAt.toISOString(),
                },
                ConditionExpression:
                  'attribute_not_exists(#pk) AND attribute_not_exists(#sk)',
                ExpressionAttributeNames: {
                  '#pk': 'pk',
                  '#sk': 'sk',
                },
              },
            },
          ],
        }),
      );
    } catch (error: unknown) {
      if (this.isEmailAlreadyInUse(error)) {
        throw new EmailAlreadyInUseError();
      }

      throw error;
    }
  }

  private toDomain(item: DynamoDbItem): User {
    this.ensureEntityType(item, AUTH_DYNAMODB_ENTITY_TYPES.user);

    return User.create({
      id: readRequiredString(item, 'id'),
      name: readRequiredString(item, 'name'),
      email: readRequiredString(item, 'email'),
      passwordHash: readRequiredString(item, 'passwordHash'),
      createdAt: readRequiredIsoDate(item, 'createdAt'),
    });
  }

  private ensureEntityType(item: DynamoDbItem, expected: string): void {
    if (readRequiredString(item, 'entityType') !== expected) {
      throw new InvalidDynamoDbItemError(
        'entityType',
        `the literal ${expected}`,
      );
    }
  }

  private isEmailAlreadyInUse(error: unknown): boolean {
    return (
      error instanceof TransactionCanceledException &&
      error.CancellationReasons?.[0]?.Code === 'ConditionalCheckFailed'
    );
  }

  private emailLookupKey(email: string): {
    readonly pk: string;
    readonly sk: string;
  } {
    return {
      pk: `EMAIL#${email}`,
      sk: AUTH_DYNAMODB_KEYS.emailLookupSortKey,
    };
  }

  private userProfileKey(userId: string): {
    readonly pk: string;
    readonly sk: string;
  } {
    return {
      pk: `USER#${userId}`,
      sk: AUTH_DYNAMODB_KEYS.userProfileSortKey,
    };
  }
}
