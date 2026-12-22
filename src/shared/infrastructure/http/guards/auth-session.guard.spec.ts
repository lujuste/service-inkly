import type { ExecutionContext } from '@nestjs/common';
import { Session } from '@modules/auth/domain/entities/session.entity';
import type { AuthenticatedRequest } from '../dtos/authenticated-request';
import { AuthSessionGuard } from './auth-session.guard';

function createSession(): Session {
  return Session.create({
    idHash: 'session-id-hash',
    userId: 'user-id',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
    expiresAt: new Date('2099-12-27T12:00:00.000Z'),
  });
}

function contextFor(request: Partial<AuthenticatedRequest>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

function setup() {
  const verify = jest.fn();
  const findByIdHash = jest.fn();
  const hash = jest.fn().mockReturnValue('session-id-hash');
  const guard = new AuthSessionGuard(
    {
      sign: jest.fn(),
      verify,
    },
    {
      save: jest.fn(),
      findByIdHash,
      deleteByIdHash: jest.fn(),
    },
    {
      generate: jest.fn(),
      hash,
    },
  );

  return { guard, verify, findByIdHash, hash };
}

describe('AuthSessionGuard', () => {
  it('hashes the opaque web cookie before finding the session', async () => {
    const { guard, findByIdHash, hash } = setup();
    const session = createSession();
    findByIdHash.mockResolvedValue(session);
    const request = {
      cookies: { inkly_session: 'raw-session-id' },
      headers: {},
    } as Partial<AuthenticatedRequest>;

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);

    expect(hash).toHaveBeenCalledWith('raw-session-id');
    expect(findByIdHash).toHaveBeenCalledWith('session-id-hash');
    expect(request.authSession).toMatchObject({
      userId: 'user-id',
      idHash: 'session-id-hash',
      channel: 'web',
    });
  });

  it('verifies the mobile JWT and looks up its persisted session', async () => {
    const { guard, verify, findByIdHash, hash } = setup();
    const session = createSession();
    verify.mockReturnValue({
      userId: 'user-id',
      idHash: 'session-id-hash',
      expiresAt: session.expiresAt,
      channel: 'mobile-app',
    });
    findByIdHash.mockResolvedValue(session);
    const request = {
      cookies: {},
      headers: {
        authorization: 'Bearer signed-session-token',
        'x-channel': 'mobile-app',
      },
    } as Partial<AuthenticatedRequest>;

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);

    expect(verify).toHaveBeenCalledWith('signed-session-token');
    expect(hash).not.toHaveBeenCalled();
    expect(findByIdHash).toHaveBeenCalledWith('session-id-hash');
  });

  it('rejects a request without a session token', async () => {
    const { guard } = setup();

    await expect(
      guard.canActivate(contextFor({ cookies: {}, headers: {} })),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('rejects a mobile authorization header without the Bearer scheme', async () => {
    const { guard, verify } = setup();

    await expect(
      guard.canActivate(
        contextFor({
          cookies: {},
          headers: {
            authorization: 'signed-session-token',
            'x-channel': 'mobile-app',
          },
        }),
      ),
    ).rejects.toMatchObject({ status: 401 });
    expect(verify).not.toHaveBeenCalled();
  });

  it('rejects a token signed for another channel', async () => {
    const { guard, verify } = setup();
    verify.mockReturnValue({
      userId: 'user-id',
      idHash: 'session-id-hash',
      expiresAt: new Date('2099-12-27T12:00:00.000Z'),
      channel: 'web',
    });

    await expect(
      guard.canActivate(
        contextFor({
          cookies: {},
          headers: {
            authorization: 'Bearer signed-session-token',
            'x-channel': 'mobile-app',
          },
        }),
      ),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('rejects a token subject that does not own the persisted session', async () => {
    const { guard, verify, findByIdHash } = setup();
    verify.mockReturnValue({
      userId: 'another-user-id',
      idHash: 'session-id-hash',
      expiresAt: new Date('2099-12-27T12:00:00.000Z'),
      channel: 'mobile-app',
    });
    findByIdHash.mockResolvedValue(createSession());

    await expect(
      guard.canActivate(
        contextFor({
          cookies: {},
          headers: {
            authorization: 'Bearer signed-session-token',
            'x-channel': 'mobile-app',
          },
        }),
      ),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('rejects a revoked session', async () => {
    const { guard, findByIdHash } = setup();
    findByIdHash.mockResolvedValue(null);

    await expect(
      guard.canActivate(
        contextFor({
          cookies: { inkly_session: 'raw-session-id' },
          headers: {},
        }),
      ),
    ).rejects.toMatchObject({ status: 401 });
  });
});
