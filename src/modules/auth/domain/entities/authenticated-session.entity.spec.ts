import { InvalidAuthenticatedSessionError } from '../errors/invalid-authenticated-session.error';
import { AuthenticatedSession } from './authenticated-session.entity';
import { Session } from './session.entity';
import { User } from './user.entity';

function createUser(id = 'user-id'): User {
  return User.create({
    id,
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });
}

function createSession(userId = 'user-id'): Session {
  return Session.create({
    idHash: 'session-id-hash',
    userId,
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
    expiresAt: new Date('2026-12-27T12:00:00.000Z'),
  });
}

describe('AuthenticatedSession', () => {
  it('represents the authenticated result without changing the persisted session', () => {
    const user = createUser();
    const session = createSession();

    const authenticatedSession = AuthenticatedSession.create({
      id: 'raw-session-id',
      user,
      session,
    });

    expect(authenticatedSession.id).toBe('raw-session-id');
    expect(authenticatedSession.user).toBe(user);
    expect(authenticatedSession.expiresAt).toEqual(session.expiresAt);
    expect(authenticatedSession.expiresAt).not.toBe(session.expiresAt);
    expect(session.idHash).toBe('session-id-hash');
  });

  it('rejects an empty opaque id', () => {
    expect(() =>
      AuthenticatedSession.create({
        id: '   ',
        user: createUser(),
        session: createSession(),
      }),
    ).toThrow(InvalidAuthenticatedSessionError);
  });

  it('rejects a session owned by another user', () => {
    expect(() =>
      AuthenticatedSession.create({
        id: 'raw-session-id',
        user: createUser(),
        session: createSession('another-user-id'),
      }),
    ).toThrow(InvalidAuthenticatedSessionError);
  });
});
