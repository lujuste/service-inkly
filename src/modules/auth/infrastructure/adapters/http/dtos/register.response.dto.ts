import type { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';

interface RegisteredUserResponse {
  readonly id: string;
  readonly name: string;
  readonly email: string;
}

interface RegisteredSessionResponse {
  readonly expiresAt: string;
}

export class RegisterResponseDto {
  private constructor(
    public readonly user: RegisteredUserResponse,
    public readonly session: RegisteredSessionResponse,
    public readonly token_type: string,
    public readonly token: string,
  ) {}

  static from(authenticatedSession: AuthenticatedSession): RegisterResponseDto {
    return new RegisterResponseDto(
      {
        id: authenticatedSession.user.id,
        name: authenticatedSession.user.name,
        email: authenticatedSession.user.email,
      },
      {
        expiresAt: authenticatedSession.expiresAt.toISOString(),
      },
      'Bearer',
      authenticatedSession.token,
    );
  }
}
