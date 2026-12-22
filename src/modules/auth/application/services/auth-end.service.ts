import type { AuthEndInputDto } from '../dtos/auth-end.input.dto';
import type { AuthEndUseCase } from '../ports/in/auth-end.use-case';
import type { SessionRepositoryPort } from '../ports/out/session.repository.port';

export class AuthEndService implements AuthEndUseCase {
  constructor(private readonly sessions: SessionRepositoryPort) {}

  async execute({ idHash }: AuthEndInputDto): Promise<void> {
    if (!idHash) return;
    await this.sessions.deleteByIdHash(idHash);
  }
}
