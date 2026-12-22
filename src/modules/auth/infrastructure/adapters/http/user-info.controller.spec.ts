import { Session } from '@modules/auth/domain/entities/session.entity';
import { User } from '@modules/auth/domain/entities/user.entity';
import type { AuthenticatedSessionContext } from '@shared/infrastructure/http/dtos/authenticated-request';
import { UserInfoController } from './user-info.controller';

function createUser(): User {
  return User.create({
    id: 'user-id',
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });
}

function createSessionContext(): AuthenticatedSessionContext {
  const session = Session.create({
    idHash: 'session-id-hash',
    userId: 'user-id',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
    expiresAt: new Date('2026-12-27T12:00:00.000Z'),
  });

  return {
    userId: session.userId,
    idHash: session.idHash,
    expiresAt: session.expiresAt,
    channel: 'web',
    session,
  };
}

describe('UserInfoController', () => {
  it('uses the authenticated session and returns a safe user response', async () => {
    const user = createUser();
    const execute = jest.fn().mockResolvedValue(user);
    const controller = new UserInfoController({ execute });

    const result = await controller.getUserInfo(createSessionContext());

    expect(execute).toHaveBeenCalledWith({ userId: 'user-id' });
    expect(result).toEqual({
      data: {
        user: {
          id: 'user-id',
          name: 'Lucas',
          email: 'lucas@example.com',
          createdAt: '2026-12-20T12:00:00.000Z',
        },
        session: {
          expiresAt: '2026-12-27T12:00:00.000Z',
          channel: 'web',
        },
      },
    });
    expect(JSON.stringify(result)).not.toContain('password-hash');
    expect(JSON.stringify(result)).not.toContain('session-id-hash');
  });
});
