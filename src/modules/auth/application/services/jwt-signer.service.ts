import { Injectable } from '@nestjs/common';
import type { SessionTokenSignerPort } from '../ports/out/session-token-signer.port';
import type { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtSessionTokenSigner implements SessionTokenSignerPort {
  constructor(private readonly jwt: JwtService) {}

  sign({
    userId,
    idHash,
    expiresAt,
    channel,
  }: {
    userId: string;
    idHash: string;
    expiresAt: Date;
    channel: 'web' | 'mobile-app';
  }): string {
    return this.jwt.sign(
      { sub: userId, jti: idHash, channel },
      {
        expiresIn: Math.max(
          0,
          Math.floor(expiresAt.getTime() / 1000) -
            Math.floor(Date.now() / 1000),
        ),
      },
    );
  }

  verify(token: string) {
    const payload = this.jwt.verify<{
      sub: string;
      jti: string;
      exp: number;
      channel: 'web' | 'mobile-app';
    }>(token);

    return {
      userId: payload.sub,
      idHash: payload.jti,
      expiresAt: new Date(payload.exp * 1000),
      channel: payload.channel,
    };
  }
}
