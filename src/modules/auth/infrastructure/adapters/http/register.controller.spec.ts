import type { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import { Session } from '@modules/auth/domain/entities/session.entity';
import { User } from '@modules/auth/domain/entities/user.entity';
import { NodeEnvironment } from '@shared/config/environment.validation';
import { RegisterController } from './register.controller';

function createAuthenticatedSession(): AuthenticatedSession {
  const user = User.create({
    id: 'user-id',
    name: 'Lucas',
    email: 'lucas@example.com',
    passwordHash: 'password-hash',
    createdAt: new Date('2026-12-20T12:00:00.000Z'),
  });

  return AuthenticatedSession.create({
    id: 'raw-session-id',
    user,
    session: Session.create({
      idHash: 'session-id-hash',
      userId: user.id,
      createdAt: new Date('2026-12-20T12:00:00.000Z'),
      expiresAt: new Date('2026-12-27T12:00:00.000Z'),
    }),
    token: 'signed-session-token',
  });
}

describe('RegisterController', () => {
  it('sets the opaque cookie and maps the entity to a safe response DTO', async () => {
    const authenticatedSession = createAuthenticatedSession();
    const registerUseCase = {
      execute: jest.fn().mockResolvedValue(authenticatedSession),
    };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue(NodeEnvironment.DEVELOPMENT),
    } as unknown as ConfigService;
    const setCookie = jest.fn();
    const response = {
      cookie: setCookie,
    } as unknown as Response;
    const controller = new RegisterController(registerUseCase, configService);
    const input = {
      name: 'Lucas',
      email: 'lucas@example.com',
      password: 'password',
    };

    const result = await controller.register(input, response);

    expect(registerUseCase.execute).toHaveBeenCalledWith({
      ...input,
      channel: 'web',
    });
    expect(setCookie).toHaveBeenCalledWith('inkly_session', 'raw-session-id', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      expires: new Date('2026-12-27T12:00:00.000Z'),
    });
    expect(result).toEqual({
      data: {
        user: {
          id: 'user-id',
          name: 'Lucas',
          email: 'lucas@example.com',
        },
        session: {
          expiresAt: '2026-12-27T12:00:00.000Z',
        },
        token_type: 'Bearer',
        token: 'signed-session-token',
      },
    });
    expect(JSON.stringify(result)).not.toContain('password-hash');
    expect(JSON.stringify(result)).not.toContain('raw-session-id');
    expect(JSON.stringify(result)).not.toContain('session-id-hash');
  });

  it('marks the cookie as secure in production', async () => {
    const registerUseCase = {
      execute: jest.fn().mockResolvedValue(createAuthenticatedSession()),
    };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue(NodeEnvironment.PRODUCTION),
    } as unknown as ConfigService;
    const setCookie = jest.fn();
    const response = {
      cookie: setCookie,
    } as unknown as Response;
    const controller = new RegisterController(registerUseCase, configService);

    await controller.register(
      {
        name: 'Lucas',
        email: 'lucas@example.com',
        password: 'password',
      },
      response,
    );

    expect(setCookie).toHaveBeenCalledWith(
      'inkly_session',
      'raw-session-id',
      expect.objectContaining({ secure: true }),
    );
  });

  it('returns a signed token without setting a cookie for mobile', async () => {
    const registerUseCase = {
      execute: jest.fn().mockResolvedValue(createAuthenticatedSession()),
    };
    const controller = new RegisterController(registerUseCase, {
      getOrThrow: jest.fn().mockReturnValue(NodeEnvironment.DEVELOPMENT),
    } as unknown as ConfigService);
    const setCookie = jest.fn();
    const input = {
      name: 'Lucas',
      email: 'lucas@example.com',
      password: 'password',
    };

    const result = await controller.register(
      input,
      { cookie: setCookie } as unknown as Response,
      'mobile-app',
    );

    expect(registerUseCase.execute).toHaveBeenCalledWith({
      ...input,
      channel: 'mobile-app',
    });
    expect(result.data.token).toBe('signed-session-token');
    expect(setCookie).not.toHaveBeenCalled();
  });
});
