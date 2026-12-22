// infrastructure/http/types/authenticated-request.ts
import type { Request } from 'express';
import type { Session } from '@modules/auth/domain/entities/session.entity';
import type { SessionTokenChannel } from '@modules/auth/application/ports/out/session-token-signer.port';

export interface AuthenticatedSessionContext {
  readonly userId: string;
  readonly idHash: string;
  readonly expiresAt: Date;
  readonly channel: SessionTokenChannel;
  readonly session: Session;
}

export interface AuthenticatedRequest extends Request {
  authSession: AuthenticatedSessionContext;
}
