export type SessionTokenChannel = 'web' | 'mobile-app';

export interface SessionTokenPayload {
  readonly userId: string;
  readonly idHash: string;
  readonly expiresAt: Date;
  readonly channel: SessionTokenChannel;
}

export abstract class SessionTokenSignerPort {
  abstract sign(input: SessionTokenPayload): string;
  abstract verify(token: string): SessionTokenPayload;
}

export const SESSION_TOKEN_SIGNER_PORT = Symbol('SESSION_TOKEN_SIGNER_PORT');
