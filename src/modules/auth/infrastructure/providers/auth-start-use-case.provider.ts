import type { Provider } from '@nestjs/common';
import { AuthStartUseCase } from '@modules/auth/application/ports/in/auth-start.use-case';
import { PasswordHasherPort } from '@modules/auth/application/ports/out/password-hasher.port';
import { SessionIdGeneratorPort } from '@modules/auth/application/ports/out/session-id-generator.port';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import { UserRepositoryPort } from '@modules/auth/application/ports/out/user.repository.port';
import { AuthStartService } from '@modules/auth/application/services/auth-start.service';
import { ClockPort } from '@shared/application/ports/clock.port';
import { SessionTokenSignerPort } from '@modules/auth/application/ports/out/session-token-signer.port';

export const authStartUseCaseProvider: Provider = {
  provide: AuthStartUseCase,
  useFactory: (
    users: UserRepositoryPort,
    sessions: SessionRepositoryPort,
    passwordHasher: PasswordHasherPort,
    sessionIds: SessionIdGeneratorPort,
    clock: ClockPort,
    tokenSigner: SessionTokenSignerPort,
  ) =>
    new AuthStartService(
      users,
      sessions,
      passwordHasher,
      sessionIds,
      clock,
      tokenSigner,
    ),
  inject: [
    UserRepositoryPort,
    SessionRepositoryPort,
    PasswordHasherPort,
    SessionIdGeneratorPort,
    ClockPort,
    SessionTokenSignerPort,
  ],
};
