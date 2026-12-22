import type { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import { Session } from '@modules/auth/domain/entities/session.entity';
import { User } from '@modules/auth/domain/entities/user.entity';
import { NodeEnvironment } from '@shared/config/environment.validation';
import { AuthController } from './auth-start.controller';

describe('AuthController', () => {
  it('maps the request to the use case and wraps its output', async () => {
    const user = User.create({
      id: 'user-id',
      name: 'Lucas',
      email: 'lucas@example.com',
      passwordHash: 'password-hash',
      createdAt: new Date('2026-12-20T12:00:00.000Z'),
    });
    const output = AuthenticatedSession.create({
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
    const authStartUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    };
    const authEndUseCase = {
      execute: jest.fn().mockResolvedValue(undefined),
    };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue(NodeEnvironment.DEVELOPMENT),
    } as unknown as ConfigService;
    const setCookie = jest.fn();
    const httpResponse = {
      cookie: setCookie,
    } as unknown as Response;
    const controller = new AuthController(
      authStartUseCase,
      authEndUseCase,
      configService,
    );

    const response = await controller.startAuth(
      {
        email: 'user@example.com',
        password: 'secret',
      },
      httpResponse,
    );

    expect(authStartUseCase.execute).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
      channel: 'web',
    });
    expect(response).toEqual({
      data: {
        expiresAt: '2026-12-27T12:00:00.000Z',
        token_type: 'Bearer',
        token: 'signed-session-token',
      },
    });
    expect(setCookie).toHaveBeenCalledWith('inkly_session', 'raw-session-id', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      expires: new Date('2026-12-27T12:00:00.000Z'),
    });
  });

  it('returns a signed token without setting a cookie for mobile', async () => {
    const user = User.create({
      id: 'user-id',
      name: 'Lucas',
      email: 'lucas@example.com',
      passwordHash: 'password-hash',
      createdAt: new Date('2026-12-20T12:00:00.000Z'),
    });
    const output = AuthenticatedSession.create({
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
    const authStartUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    };
    const controller = new AuthController(
      authStartUseCase,
      { execute: jest.fn() },
      {
        getOrThrow: jest.fn().mockReturnValue(NodeEnvironment.DEVELOPMENT),
      } as unknown as ConfigService,
    );
    const setCookie = jest.fn();

    const result = await controller.startAuth(
      { email: 'user@example.com', password: 'secret' },
      { cookie: setCookie } as unknown as Response,
      'mobile-app',
    );

    expect(authStartUseCase.execute).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
      channel: 'mobile-app',
    });
    expect(result.data.token).toBe('signed-session-token');
    expect(setCookie).not.toHaveBeenCalled();
  });
});
