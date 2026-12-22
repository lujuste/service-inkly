import type { Provider } from '@nestjs/common';
import { SessionRepositoryPort } from '@modules/auth/application/ports/out/session.repository.port';
import { AuthEndService } from '@modules/auth/application/services/auth-end.service';
import { AuthEndUseCase } from '@modules/auth/application/ports/in/auth-end.use-case';

export const authEndUseCaseProvider: Provider = {
  provide: AuthEndUseCase,
  useFactory: (sessions: SessionRepositoryPort) => new AuthEndService(sessions),
  inject: [SessionRepositoryPort],
};
