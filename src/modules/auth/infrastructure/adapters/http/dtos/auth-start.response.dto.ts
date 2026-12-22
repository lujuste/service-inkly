import type { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';

export class AuthStartResponseDto {
  private constructor(
    public readonly expiresAt: string,
    public readonly token_type: string,
    public readonly token: string,
  ) {}

  static from(session: AuthenticatedSession): AuthStartResponseDto {
    return new AuthStartResponseDto(
      session.expiresAt.toISOString(),
      'Bearer',
      session.token,
    );
  }
}
