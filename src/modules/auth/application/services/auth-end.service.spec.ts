import { Session } from '@modules/auth/domain/entities/session.entity';
import { AuthEndService } from './auth-end.service';

function createSession(idHash: string, userId: string): Session {
  return Session.create({
    idHash,
    userId,
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
    expiresAt: new Date('2026-12-27T12:00:00.000Z'),
  });
}

function setup(initialSessions: Session[] = []): {
  readonly service: AuthEndService;
  readonly sessions: Map<string, Session>;
  readonly deleteByIdHash: jest.Mock;
  readonly hashSessionId: jest.Mock;
} {
  const sessions = new Map<string, Session>(
    initialSessions.map((session) => [session.idHash, session]),
  );
  const deleteByIdHash = jest.fn((idHash: string) => {
    sessions.delete(idHash);
    return Promise.resolve();
  });
  const hashSessionId = jest.fn((id: string) => `hash-of:${id}`);

  const service = new AuthEndService(
    {
      save: (session) => {
        sessions.set(session.idHash, session);
        return Promise.resolve();
      },
      findByIdHash: (idHash) => Promise.resolve(sessions.get(idHash) ?? null),
      deleteByIdHash,
    },
    {
      generate: jest.fn(),
      hash: hashSessionId,
    },
  );

  return { service, sessions, deleteByIdHash, hashSessionId };
}

describe('AuthEndService', () => {
  it('hashes the raw session id and deletes the matching session', async () => {
    const { service, sessions, deleteByIdHash, hashSessionId } = setup([
      createSession('hash-of:raw-session-id', 'user-id'),
    ]);

    await service.execute({ idHash: 'raw-session-id' });

    expect(hashSessionId).toHaveBeenCalledWith('raw-session-id');
    expect(deleteByIdHash).toHaveBeenCalledTimes(1);
    expect(deleteByIdHash).toHaveBeenCalledWith('hash-of:raw-session-id');
    expect(sessions.has('hash-of:raw-session-id')).toBe(false);
  });

  it('never passes the raw session id to the repository', async () => {
    const { service, deleteByIdHash } = setup();

    await service.execute({ idHash: 'raw-session-id' });

    expect(deleteByIdHash).not.toHaveBeenCalledWith('raw-session-id');
  });

  it('keeps the other sessions untouched', async () => {
    const { service, sessions } = setup([
      createSession('hash-of:raw-session-id', 'user-id'),
      createSession('hash-of:other-session-id', 'other-user-id'),
    ]);

    await service.execute({ idHash: 'raw-session-id' });

    expect(sessions.has('hash-of:other-session-id')).toBe(true);
    expect(sessions.size).toBe(1);
  });

  it('does nothing when there is no session id', async () => {
    const { service, deleteByIdHash, hashSessionId } = setup();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await expect(service.execute({} as any)).resolves.toBeUndefined();

    expect(hashSessionId).not.toHaveBeenCalled();
    expect(deleteByIdHash).not.toHaveBeenCalled();
  });

  it('is idempotent when the session does not exist', async () => {
    const { service, sessions, deleteByIdHash } = setup();

    await expect(
      service.execute({ idHash: 'missing-session-id' }),
    ).resolves.toBeUndefined();

    expect(deleteByIdHash).toHaveBeenCalledWith('hash-of:missing-session-id');
    expect(sessions.size).toBe(0);
  });

  it('propagates repository failures', async () => {
    const failure = new Error('dynamodb unavailable');
    const service = new AuthEndService(
      {
        save: () => Promise.resolve(),
        findByIdHash: () => Promise.resolve(null),
        deleteByIdHash: () => Promise.reject(failure),
      },
      {
        generate: jest.fn(),
        hash: (id) => `hash-of:${id}`,
      },
    );

    await expect(service.execute({ idHash: 'raw-session-id' })).rejects.toBe(
      failure,
    );
  });
});
