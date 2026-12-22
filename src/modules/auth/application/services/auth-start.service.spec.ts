import { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import type { Session } from '@modules/auth/domain/entities/session.entity';
import { User } from '@modules/auth/domain/entities/user.entity';
import { InvalidCredentialsError } from '@modules/auth/domain/errors/invalid-credentials.error';
import { AuthStartService } from './auth-start.service';

interface SetupOptions {
  readonly user?: User | null;
}

function createUser(): User {
  return User.create({
    id: 'user-id',
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });
}

function setup(options: SetupOptions = {}): {
  readonly service: AuthStartService;
  readonly sessions: Map<string, Session>;
  readonly findByEmail: jest.Mock;
  readonly verifyPassword: jest.Mock;
  readonly generateSessionId: jest.Mock;
  readonly signToken: jest.Mock;
} {
  const user = options.user === undefined ? createUser() : options.user;
  const sessions = new Map<string, Session>();
  const findByEmail = jest.fn().mockResolvedValue(user);
  const verifyPassword = jest.fn((plainText: string, hash: string | null) =>
    Promise.resolve(
      plainText === 'correct-password' && hash === 'password-hash',
    ),
  );
  const generateSessionId = jest.fn().mockReturnValue({
    id: 'raw-session-id',
    hash: 'session-id-hash',
  });
  const signToken = jest.fn().mockReturnValue('signed-session-token');
  const service = new AuthStartService(
    {
      findById: () => Promise.resolve(user),
      findByEmail,
      create: () => Promise.resolve(),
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
      hash: (plainText) => Promise.resolve(`hashed:${plainText}`),
      verify: verifyPassword,
    },
    {
      generate: generateSessionId,
      hash: (id) => `hash-of:${id}`,
    },
    {
      now: () => new Date('2026-12-20T12:00:00.000Z'),
    },
    {
      sign: signToken,
      verify: jest.fn(),
    },
  );

  return {
    service,
    sessions,
    findByEmail,
    verifyPassword,
    generateSessionId,
    signToken,
  };
}

describe('AuthStartService', () => {
  it('validates the credentials and creates an opaque session', async () => {
    const {
      service,
      sessions,
      findByEmail,
      verifyPassword,
      generateSessionId,
      signToken,
    } = setup();

    const result = await service.execute({
      email: '  LUCAS@EXAMPLE.COM  ',
      password: 'correct-password',
    });

    expect(result).toBeInstanceOf(AuthenticatedSession);
    expect(result.id).toBe('raw-session-id');
    expect(result.token).toBe('signed-session-token');
    expect(result.user.id).toBe('user-id');
    expect(result.expiresAt).toEqual(new Date('2026-12-27T12:00:00.000Z'));
    expect(findByEmail).toHaveBeenCalledWith('lucas@example.com');
    expect(verifyPassword).toHaveBeenCalledWith(
      'correct-password',
      'password-hash',
    );
    expect(generateSessionId).toHaveBeenCalledTimes(1);
    expect(signToken).toHaveBeenCalledWith({
      userId: 'user-id',
      idHash: 'session-id-hash',
      expiresAt: new Date('2026-12-27T12:00:00.000Z'),
      channel: 'web',
    });
    expect(sessions.get('session-id-hash')?.userId).toBe('user-id');
    expect(sessions.has('raw-session-id')).toBe(false);
  });

  it('rejects an incorrect password without creating a session', async () => {
    const { service, sessions, generateSessionId } = setup();

    await expect(
      service.execute({
        email: 'lucas@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
    expect(generateSessionId).not.toHaveBeenCalled();
    expect(sessions.size).toBe(0);
  });

  it('performs a dummy verification when the email is not registered', async () => {
    const { service, verifyPassword, sessions, generateSessionId } = setup({
      user: null,
    });

    await expect(
      service.execute({
        email: 'missing@example.com',
        password: 'any-password',
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    expect(verifyPassword).toHaveBeenCalledWith('any-password', null);
    expect(generateSessionId).not.toHaveBeenCalled();
    expect(sessions.size).toBe(0);
  });
});
