import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import {
  SESSION_TOKEN_SIGNER_PORT,
  type SessionTokenSignerPort,
  type SessionTokenChannel,
} from '@modules/auth/application/ports/out/session-token-signer.port';
import { readAuthToken } from '@modules/auth/infrastructure/adapters/http/set-auth-session-cookie';
import type { AuthenticatedRequest } from '../dtos/authenticated-request';

@Injectable()
export class AuthSessionGuard implements CanActivate {
  constructor(
    @Inject(SESSION_TOKEN_SIGNER_PORT)
    private readonly signer: SessionTokenSignerPort,
    private readonly sessions: SessionRepositoryPort,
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

    if (isMobile) {
      // Mobile: token é JWT assinado (já sem "Bearer ").
      // verify valida assinatura e expiração do JWT.
      let payload;
      try {
        payload = this.signer.verify(token);
      } catch {
        throw new UnauthorizedException('Invalid or expired session token');
      }

      idHash = payload.idHash;
      channel = payload.channel;
    } else {
      // Web: cookie HttpOnly carrega o id opaco (idHash direto).
      idHash = token;
      channel = 'web';
    }

    // Fonte da verdade: DynamoDB. Garante revogação imediata no /end
    // e expiração real da sessão (além do exp do JWT).
    const session = await this.sessions.findByIdHash(idHash);

    if (!session) {
      throw new UnauthorizedException('Session revoked');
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
