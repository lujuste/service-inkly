import { ClockPort } from '@shared/application/ports/clock.port';
import { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';
import { Session } from '@modules/auth/domain/entities/session.entity';
import { User } from '@modules/auth/domain/entities/user.entity';
import { InvalidCredentialsError } from '@modules/auth/domain/errors/invalid-credentials.error';
import type { AuthStartInputDto } from '../dtos/auth-start.input.dto';
import { AuthStartUseCase } from '../ports/in/auth-start.use-case';
import { PasswordHasherPort } from '../ports/out/password-hasher.port';
import { SessionIdGeneratorPort } from '../ports/out/session-id-generator.port';
import { SessionRepositoryPort } from '../ports/out/session.repository.port';
import {
  type SessionTokenSignerPort,
  type SessionTokenChannel,
} from '../ports/out/session-token-signer.port';
import { UserRepositoryPort } from '../ports/out/user.repository.port';
import { DEFAULT_SESSION_TTL_MS } from './constants/ttlTimeout.constant';

export class AuthStartService implements AuthStartUseCase {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly sessions: SessionRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly sessionIds: SessionIdGeneratorPort,
    private readonly clock: ClockPort,
    private readonly tokenSigner: SessionTokenSignerPort,
    private readonly sessionTtlMs: number = DEFAULT_SESSION_TTL_MS,
  ) {}

  async execute(input: AuthStartInputDto): Promise<AuthenticatedSession> {
    const email = User.normalizeEmail(input.email);
    const user = await this.users.findByEmail(email);

    const passwordMatches = await this.passwordHasher.verify(
      input.password,
      user?.passwordHash ?? null,
    );

    if (!user || !passwordMatches) {
      throw new InvalidCredentialsError();
    }

    const now = this.clock.now();
    const generatedSessionId = this.sessionIds.generate();
    const session = Session.create({
      idHash: generatedSessionId.hash,
      userId: user.id,
      createdAt: now,
      expiresAt: new Date(now.getTime() + this.sessionTtlMs),
    });

    await this.sessions.save(session);

    const channel: SessionTokenChannel =
      input.channel === 'mobile-app' ? 'mobile-app' : 'web';

    const token = this.tokenSigner.sign({
      userId: user.id,
      idHash: session.idHash,
      expiresAt: session.expiresAt,
      channel,
    });

    return AuthenticatedSession.create({
      id: generatedSessionId.id,
      user,
      session,
      token,
    });
  }
}
