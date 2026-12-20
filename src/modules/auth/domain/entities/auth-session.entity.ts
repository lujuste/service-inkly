import {
  InvalidAuthSessionError,
  type AuthSessionTokenField,
} from '../errors/invalid-auth-session.error';

interface CreateAuthSessionProps {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export class AuthSession {
  private constructor(
    public readonly accessToken: string,
    public readonly refreshToken: string,
  ) {}

  static create(props: CreateAuthSessionProps): AuthSession {
    AuthSession.ensureTokenIsPresent('accessToken', props.accessToken);
    AuthSession.ensureTokenIsPresent('refreshToken', props.refreshToken);

    return new AuthSession(props.accessToken, props.refreshToken);
  }

  private static ensureTokenIsPresent(
    field: AuthSessionTokenField,
    token: string,
  ): void {
    if (token.trim().length === 0) {
      throw new InvalidAuthSessionError(field);
    }
  }
}
