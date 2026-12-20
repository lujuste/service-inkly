import type { AuthStartInputDto } from '../dtos/auth-start.input.dto';
import type { AuthStartOutputDto } from '../dtos/auth-start.output.dto';
import { AuthStartUseCase } from '../ports/in/auth-start.use-case';
import { AuthProviderPort } from '../ports/out/auth-provider.port';
import { AuthSession } from '../../domain/entities/auth-session.entity';

export class AuthStartService implements AuthStartUseCase {
  constructor(private readonly authProvider: AuthProviderPort) {}

  async execute(input: AuthStartInputDto): Promise<AuthStartOutputDto> {
    const tokens = await this.authProvider.authenticate({
      email: input.email,
      password: input.password,
    });

    const session = AuthSession.create(tokens);

    return {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    };
  }
}
