import type { AuthStartOutputDto } from '@modules/auth/application/dtos/auth-start.output.dto';

export class AuthStartResponseDto {
  private constructor(
    public readonly accessToken: string,
    public readonly refreshToken: string,
  ) {}

  static from(output: AuthStartOutputDto): AuthStartResponseDto {
    return new AuthStartResponseDto(output.accessToken, output.refreshToken);
  }
}
