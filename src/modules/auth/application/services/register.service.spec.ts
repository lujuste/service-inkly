import { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import type { Session } from '@modules/auth/domain/entities/session.entity';
import type { User } from '@modules/auth/domain/entities/user.entity';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { RegisterService } from './register.service';

function setup(): {
  readonly service: RegisterService;
  readonly users: Map<string, User>;
  readonly sessions: Map<string, Session>;
  readonly hashPassword: jest.Mock;
  readonly signToken: jest.Mock;
} {
  const users = new Map<string, User>();
  const sessions = new Map<string, Session>();
  const hashPassword = jest.fn((plainText: string) =>
    Promise.resolve(`hashed:${plainText}`),
  );
  const signToken = jest.fn().mockReturnValue('signed-session-token');

  const service = new RegisterService(
    {
      findById: (userId) =>
        Promise.resolve(
          [...users.values()].find((user) => user.id === userId) ?? null,
        ),
      findByEmail: (email) => Promise.resolve(users.get(email) ?? null),
      create: (user) => {
        if (users.has(user.email)) {
          throw new EmailAlreadyInUseError();
        }

        users.set(user.email, user);
        return Promise.resolve();
      },
    },
    {
      save: (session) => {
        sessions.set(session.idHash, session);
        return Promise.resolve();
      },
      findByIdHash: (idHash) => Promise.resolve(sessions.get(idHash) ?? null),
      deleteByIdHash: (idHash) => {
        sessions.delete(idHash);
        return Promise.resolve();
      },
    },
    {
      hash: hashPassword,
      verify: (plainText, hash) =>
        Promise.resolve(hash === `hashed:${plainText}`),
    },
    {
      generate: () => ({
        id: 'raw-session-id',
        hash: 'session-id-hash',
      }),
      hash: (id) => `hash-of:${id}`,
    },
    {
      now: () => new Date('2026-12-20T12:00:00.000Z'),
    },
    {
      generate: () => 'user-id',
    },
    {
      sign: signToken,
      verify: jest.fn(),
    },
  );

  return { service, users, sessions, hashPassword, signToken };
}

describe('RegisterService', () => {
  const input = {
    name: '  Lucas Juste  ',
    email: '  Lucas@Example.COM  ',
    password: 'secret-password',
  };

  it('registers the user and creates an opaque server-side session', async () => {
    const { service, users, sessions, hashPassword, signToken } = setup();

    const output = await service.execute(input);

    expect(output).toBeInstanceOf(AuthenticatedSession);
    expect(output.id).toBe('raw-session-id');
    expect(output.token).toBe('signed-session-token');
    expect(output.user).toMatchObject({
      id: 'user-id',
      name: 'Lucas Juste',
      email: 'lucas@example.com',
    });
    expect(output.expiresAt).toEqual(new Date('2026-12-27T12:00:00.000Z'));
    expect(hashPassword).toHaveBeenCalledWith('secret-password');
    expect(users.get('lucas@example.com')?.passwordHash).toBe(
      'hashed:secret-password',
    );
    expect(sessions.get('session-id-hash')?.userId).toBe('user-id');
    expect(signToken).toHaveBeenCalledWith({
      userId: 'user-id',
      idHash: 'session-id-hash',
      expiresAt: new Date('2026-12-27T12:00:00.000Z'),
      channel: 'web',
    });
  });

  it('never persists the raw session id', async () => {
    const { service, sessions } = setup();

    await service.execute(input);

    expect(sessions.has('raw-session-id')).toBe(false);
    expect(sessions.has('session-id-hash')).toBe(true);
  });

  it('rejects an email that is already registered before hashing again', async () => {
    const { service, hashPassword } = setup();
    await service.execute(input);

    await expect(service.execute(input)).rejects.toBeInstanceOf(
      EmailAlreadyInUseError,
    );
    expect(hashPassword).toHaveBeenCalledTimes(1);
  });
});
