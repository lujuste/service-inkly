import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SessionIdGeneratorPort } from '@modules/auth/application/ports/out/session-id-generator.port';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import {
  SessionTokenSignerPort,
  type SessionTokenChannel,
} from '@modules/auth/application/ports/out/session-token-signer.port';
import { readAuthToken } from '@modules/auth/infrastructure/adapters/http/set-auth-session-cookie';
import type { AuthenticatedRequest } from '../dtos/authenticated-request';

@Injectable()
export class AuthSessionGuard implements CanActivate {
  constructor(
    private readonly signer: SessionTokenSignerPort,
    private readonly sessions: SessionRepositoryPort,
    private readonly sessionIds: SessionIdGeneratorPort,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readAuthToken(request);
    const isMobile = request.headers['x-channel'] === 'mobile-app';

    if (!token) {
      throw new UnauthorizedException('Missing session token');
    }

    let idHash: string;
    let channel: SessionTokenChannel;
    let mobileUserId: string | undefined;

    if (isMobile) {
      // Mobile: token é JWT assinado (já sem "Bearer ").
      // verify valida assinatura e expiração do JWT.
      let payload;
      try {
        payload = this.signer.verify(token);
      } catch {
        throw new UnauthorizedException('Invalid or expired session token');
      }

      if (payload.channel !== 'mobile-app') {
        throw new UnauthorizedException('Invalid session token channel');
      }

      idHash = payload.idHash;
      mobileUserId = payload.userId;
      channel = 'mobile-app';
    } else {
      // Web: o cookie contém o ID opaco; somente o hash é persistido.
      idHash = this.sessionIds.hash(token);
      channel = 'web';
    }

    // Fonte da verdade: DynamoDB. Garante revogação imediata no /end
    // e expiração real da sessão (além do exp do JWT).
    const session = await this.sessions.findByIdHash(idHash);

    if (!session) {
      throw new UnauthorizedException('Session revoked');
    }

    if (mobileUserId !== undefined && mobileUserId !== session.userId) {
      throw new UnauthorizedException('Invalid session token subject');
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Session expired');
    }

    request.authSession = {
      userId: session.userId,
      idHash: session.idHash,
      expiresAt: session.expiresAt,
      channel,
      session,
    };

    return true;
  }
}
