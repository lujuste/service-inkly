import { TransactionCanceledException } from '@aws-sdk/client-dynamodb';
import {
  type DynamoDBDocumentClient,
  GetCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { User } from '@modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { InvalidDynamoDbItemError } from '@shared/infrastructure/database/dynamodb/dynamodb-item-reader';
import { DynamoDbUserRepository } from './dynamodb-user.repository';

const TABLE_NAME = 'inkly_DEV';
type SendCommand = (command: unknown) => Promise<Record<string, unknown>>;

function createUser(id = 'user-id'): User {
  return User.create({
    id,
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });
}

function setup(): {
  readonly repository: DynamoDbUserRepository;
  readonly send: jest.MockedFunction<SendCommand>;
} {
  const send: jest.MockedFunction<SendCommand> = jest.fn();
  const client = { send } as unknown as DynamoDBDocumentClient;

  return {
    repository: new DynamoDbUserRepository(client, TABLE_NAME),
    send,
  };
}

describe('DynamoDbUserRepository', () => {
  it('finds a user profile directly by id', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({
      Item: {
        pk: 'USER#user-id',
        sk: 'PROFILE',
        entityType: 'USER',
        id: 'user-id',
        name: 'Lucas',
        email: 'lucas@example.com',
        passwordHash: 'password-hash',
        createdAt: '2026-12-20T12:00:00.000Z',
      },
    });

    await expect(repository.findById('user-id')).resolves.toMatchObject({
      id: 'user-id',
      email: 'lucas@example.com',
    });

    const command = send.mock.calls[0][0] as GetCommand;
    expect(command).toBeInstanceOf(GetCommand);
    expect(command.input).toEqual({
      TableName: TABLE_NAME,
      Key: { pk: 'USER#user-id', sk: 'PROFILE' },
      ConsistentRead: false,
    });
  });

  it('returns null when the user id does not exist', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({});

    await expect(repository.findById('missing-user-id')).resolves.toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('finds a user through the normalized email marker', async () => {
    const { repository, send } = setup();
    send
      .mockResolvedValueOnce({
        Item: {
          pk: 'EMAIL#lucas@example.com',
          sk: 'EMAIL',
          entityType: 'EMAIL',
          userId: 'user-id',
        },
      })
      .mockResolvedValueOnce({
        Item: {
          pk: 'USER#user-id',
          sk: 'PROFILE',
          entityType: 'USER',
          id: 'user-id',
          name: 'Lucas',
          email: 'lucas@example.com',
          passwordHash: 'password-hash',
          createdAt: '2026-12-20T12:00:00.000Z',
        },
      });

    const user = await repository.findByEmail('  LUCAS@EXAMPLE.COM  ');

    expect(user).toBeInstanceOf(User);
    expect(user).toMatchObject({
      id: 'user-id',
      email: 'lucas@example.com',
      passwordHash: 'password-hash',
    });
    expect(user?.createdAt).toEqual(new Date('2026-12-20T12:00:00.000Z'));

    const emailCommand = send.mock.calls[0][0] as GetCommand;
    const userCommand = send.mock.calls[1][0] as GetCommand;
    expect(emailCommand).toBeInstanceOf(GetCommand);
    expect(emailCommand.input).toEqual({
      TableName: TABLE_NAME,
      Key: { pk: 'EMAIL#lucas@example.com', sk: 'EMAIL' },
      ConsistentRead: true,
    });
    expect(userCommand.input.Key).toEqual({
      pk: 'USER#user-id',
      sk: 'PROFILE',
    });
  });

  it('returns null without a second read when the email does not exist', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({});

    await expect(
      repository.findByEmail('missing@example.com'),
    ).resolves.toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('rejects an orphan email marker', async () => {
    const { repository, send } = setup();
    send
      .mockResolvedValueOnce({
        Item: { entityType: 'EMAIL', userId: 'missing-user-id' },
      })
      .mockResolvedValueOnce({});

    await expect(
      repository.findByEmail('lucas@example.com'),
    ).rejects.toBeInstanceOf(InvalidDynamoDbItemError);
  });

  it.each([
    ['another-user-id', 'lucas@example.com'],
    ['user-id', 'another@example.com'],
  ])(
    'rejects a profile inconsistent with its email marker',
    async (profileUserId, profileEmail) => {
      const { repository, send } = setup();
      send
        .mockResolvedValueOnce({
          Item: { entityType: 'EMAIL', userId: 'user-id' },
        })
        .mockResolvedValueOnce({
          Item: {
            entityType: 'USER',
            id: profileUserId,
            name: 'Lucas',
            email: profileEmail,
            passwordHash: 'password-hash',
            createdAt: '2026-12-20T12:00:00.000Z',
          },
        });

      await expect(
        repository.findByEmail('lucas@example.com'),
      ).rejects.toBeInstanceOf(InvalidDynamoDbItemError);
    },
  );

  it('creates the email marker and user profile atomically', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({});

    await repository.create(createUser());

    const command = send.mock.calls[0][0] as TransactWriteCommand;
    expect(command).toBeInstanceOf(TransactWriteCommand);
    expect(command.input.TransactItems).toEqual([
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            pk: 'EMAIL#lucas@example.com',
            sk: 'EMAIL',
            entityType: 'EMAIL',
            userId: 'user-id',
          },
          ConditionExpression:
            'attribute_not_exists(#pk) AND attribute_not_exists(#sk)',
          ExpressionAttributeNames: { '#pk': 'pk', '#sk': 'sk' },
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            pk: 'USER#user-id',
            sk: 'PROFILE',
            entityType: 'USER',
            id: 'user-id',
            name: 'Lucas',
            email: 'lucas@example.com',
            passwordHash: 'password-hash',
            createdAt: '2026-12-20T12:00:00.000Z',
          },
          ConditionExpression:
            'attribute_not_exists(#pk) AND attribute_not_exists(#sk)',
          ExpressionAttributeNames: { '#pk': 'pk', '#sk': 'sk' },
        },
      },
    ]);
  });

  it('maps a concurrent email conflict to the domain error', async () => {
    const { repository, send } = setup();
    send.mockRejectedValueOnce(
      new TransactionCanceledException({
        $metadata: {},
        message: 'Transaction cancelled',
        CancellationReasons: [{ Code: 'ConditionalCheckFailed' }],
      }),
    );

    await expect(repository.create(createUser())).rejects.toBeInstanceOf(
      EmailAlreadyInUseError,
    );
  });

  it('does not hide a cancellation unrelated to the email marker', async () => {
    const { repository, send } = setup();
    const error = new TransactionCanceledException({
      $metadata: {},
      message: 'Transaction cancelled',
      CancellationReasons: [
        { Code: 'None' },
        { Code: 'ConditionalCheckFailed' },
      ],
    });
    send.mockRejectedValueOnce(error);

    await expect(repository.create(createUser())).rejects.toBe(error);
  });
});
