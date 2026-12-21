import type { Response } from 'express';
import type { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import { NodeEnvironment } from '@shared/config/environment.validation';

export const AUTH_SESSION_COOKIE_NAME = 'inkly_session';

export function setAuthSessionCookie(
  response: Response,
  session: AuthenticatedSession,
  environment: NodeEnvironment,
): void {
  response.cookie(AUTH_SESSION_COOKIE_NAME, session.id, {
    httpOnly: true,
    secure: environment === NodeEnvironment.PRODUCTION,
    sameSite: 'lax',
    path: '/',
    expires: session.expiresAt,
  });
}
