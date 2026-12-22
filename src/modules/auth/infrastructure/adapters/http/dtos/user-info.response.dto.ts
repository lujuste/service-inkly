import type { User } from '@modules/auth/domain/entities/user.entity';
import type { AuthenticatedSessionContext } from '@shared/infrastructure/http/dtos/authenticated-request';

interface UserInfoUserResponse {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly createdAt: string;
}

interface UserInfoSessionResponse {
  readonly expiresAt: string;
  readonly channel: 'web' | 'mobile-app';
}

export class UserInfoResponseDto {
  private constructor(
    public readonly user: UserInfoUserResponse,
    public readonly session: UserInfoSessionResponse,
  ) {}

  static from(
    user: User,
    session: AuthenticatedSessionContext,
  ): UserInfoResponseDto {
    return new UserInfoResponseDto(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
      {
        expiresAt: session.expiresAt.toISOString(),
        channel: session.channel,
      },
    );
  }
}
