import type { AuthenticatedSession } from '@modules/auth/domain/entities/authenticated-session.entity';

export class AuthStartResponseDto {
  private constructor(public readonly expiresAt: string) {}

  static from(session: AuthenticatedSession): AuthStartResponseDto {
    return new AuthStartResponseDto(session.expiresAt.toISOString());
  }
}
