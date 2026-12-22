import type { CookieOptions, Request, Response } from 'express';
import type { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import { NodeEnvironment } from '@shared/config/environment.validation';

export const AUTH_SESSION_COOKIE_NAME = 'inkly_session';

function baseCookieOptions(environment: NodeEnvironment): CookieOptions {
  return {
    httpOnly: true,
    secure: environment === NodeEnvironment.PRODUCTION,
    sameSite: 'lax',
    path: '/',
  };
}

export function setAuthSessionCookie(
  response: Response,
  session: AuthenticatedSession,
  environment: NodeEnvironment,
): void {
  response.cookie(AUTH_SESSION_COOKIE_NAME, session.id, {
    ...baseCookieOptions(environment),
    expires: session.expiresAt,
  });
}

export function clearAuthSessionCookie(
  response: Response,
  environment: NodeEnvironment,
): void {
  response.clearCookie(
    AUTH_SESSION_COOKIE_NAME,
    baseCookieOptions(environment),
  );
}

export function readAuthToken(request: Request): string | undefined {
  const cookies = request.cookies as Record<string, unknown> | undefined;
  const authorization = request.headers['authorization'];
  const xChannel = request.headers['x-channel'];
  const value = cookies?.[AUTH_SESSION_COOKIE_NAME];

  if (typeof authorization === 'string' && xChannel === 'mobile-app') {
    const bearerToken = /^Bearer\s+(.+)$/i.exec(authorization)?.[1]?.trim();
    return bearerToken?.length ? bearerToken : undefined;
  }

  return typeof value === 'string' ? value : undefined;
}

export const readAuthSessionCookie = readAuthToken;
