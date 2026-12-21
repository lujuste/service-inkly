import {
  DeleteCommand,
  type DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Session } from '@modules/auth/domain/entities/session.entity';
import { InvalidDynamoDbItemError } from '@shared/infrastructure/database/dynamodb/dynamodb-item-reader';
import { DynamoDbSessionRepository } from './dynamodb-session.repository';

const TABLE_NAME = 'inkly_DEV';
type SendCommand = (command: unknown) => Promise<Record<string, unknown>>;

function createSession(): Session {
  return Session.create({
    idHash: 'session-id-hash',
    userId: 'user-id',
    createdAt: new Date('2026-12-20T12:00:00.123Z'),
    expiresAt: new Date('2026-12-27T12:00:00.456Z'),
  });
}

function setup(): {
  readonly repository: DynamoDbSessionRepository;
  readonly send: jest.MockedFunction<SendCommand>;
} {
  const send: jest.MockedFunction<SendCommand> = jest.fn();
  const client = { send } as unknown as DynamoDBDocumentClient;

  return {
    repository: new DynamoDbSessionRepository(client, TABLE_NAME),
    send,
  };
}

describe('DynamoDbSessionRepository', () => {
  it('saves only the session hash and an epoch-seconds TTL', async () => {
    const { repository, send } = setup();
    const session = createSession();
    send.mockResolvedValueOnce({});

    await repository.save(session);

    const command = send.mock.calls[0][0] as PutCommand;
    expect(command).toBeInstanceOf(PutCommand);
    expect(command.input).toEqual({
      TableName: TABLE_NAME,
      Item: {
        pk: 'SESSION#session-id-hash',
        sk: 'SESSION',
        entityType: 'SESSION',
        idHash: 'session-id-hash',
        userId: 'user-id',
        createdAt: '2026-12-20T12:00:00.123Z',
        expiresAt: Math.ceil(session.expiresAt.getTime() / 1000),
      },
    });
    expect(typeof command.input.Item?.expiresAt).toBe('number');
  });

  it('finds and rehydrates a session by hash', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({
      Item: {
        pk: 'SESSION#session-id-hash',
        sk: 'SESSION',
        entityType: 'SESSION',
        idHash: 'session-id-hash',
        userId: 'user-id',
        createdAt: '2026-12-20T12:00:00.000Z',
        expiresAt: 1_798_372_800,
      },
    });

    const session = await repository.findByIdHash('session-id-hash');

    expect(session).toBeInstanceOf(Session);
    expect(session).toMatchObject({
      idHash: 'session-id-hash',
      userId: 'user-id',
    });
    expect(session?.expiresAt).toEqual(new Date(1_798_372_800 * 1000));
    const command = send.mock.calls[0][0] as GetCommand;
    expect(command.input).toEqual({
      TableName: TABLE_NAME,
      Key: { pk: 'SESSION#session-id-hash', sk: 'SESSION' },
      ConsistentRead: true,
    });
  });

  it('returns null when the session does not exist', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({});

    await expect(repository.findByIdHash('missing-hash')).resolves.toBeNull();
  });

  it('deletes a session by hash', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({});

    await repository.deleteByIdHash('session-id-hash');

    const command = send.mock.calls[0][0] as DeleteCommand;
    expect(command).toBeInstanceOf(DeleteCommand);
    expect(command.input).toEqual({
      TableName: TABLE_NAME,
      Key: { pk: 'SESSION#session-id-hash', sk: 'SESSION' },
    });
  });

  it('rejects an item from another entity type', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({ Item: { entityType: 'USER' } });

    await expect(
      repository.findByIdHash('session-id-hash'),
    ).rejects.toBeInstanceOf(InvalidDynamoDbItemError);
  });

  it('rejects a session stored under a mismatched hash', async () => {
    const { repository, send } = setup();
    send.mockResolvedValueOnce({
      Item: {
        entityType: 'SESSION',
        idHash: 'another-session-hash',
        userId: 'user-id',
        createdAt: '2026-12-20T12:00:00.000Z',
        expiresAt: 1_798_372_800,
      },
    });

    await expect(
      repository.findByIdHash('session-id-hash'),
    ).rejects.toBeInstanceOf(InvalidDynamoDbItemError);
  });
});
