import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type {
  SessionTokenPayload,
  SessionTokenSignerPort,
} from '@modules/auth/application/ports/out/session-token-signer.port';

interface JwtPayload {
  sub: string;
  jti: string;
  exp: number;
  channel: 'web' | 'mobile-app';
}

@Injectable()
export class JwtSessionTokenSigner implements SessionTokenSignerPort {
  constructor(private readonly jwt: JwtService) {}

  sign({ userId, idHash, expiresAt, channel }: SessionTokenPayload): string {
    const exp = Math.floor(expiresAt.getTime() / 1000);
    const iat = Math.floor(Date.now() / 1000);
    const ttl = exp - iat;

    if (ttl <= 0) {
      throw new Error('Cannot sign an already expired session');
    }

    return this.jwt.sign(
      { sub: userId, jti: idHash, channel },
      { expiresIn: ttl },
    );
  }

  verify(token: string): SessionTokenPayload {
    const payload = this.jwt.verify<JwtPayload>(token);

    return {
      userId: payload.sub,
      idHash: payload.jti,
      expiresAt: new Date(payload.exp * 1000),
      channel: payload.channel,
    };
  }
}
