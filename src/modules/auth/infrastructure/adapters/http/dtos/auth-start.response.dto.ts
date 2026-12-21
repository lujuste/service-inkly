import type { AuthStartOutputDto } from '@modules/auth/application/dtos/auth-start.output.dto';

export class AuthStartResponseDto {
  private constructor(public readonly expiresAt: string) {}

  static from(output: AuthStartOutputDto): AuthStartResponseDto {
    return new AuthStartResponseDto(output.session.expiresAt.toISOString());
  }
}
