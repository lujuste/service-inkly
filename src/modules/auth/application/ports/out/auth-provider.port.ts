export interface AuthProviderCredentials {
  readonly email: string;
  readonly password: string;
}

export interface AuthProviderTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export abstract class AuthProviderPort {
  abstract authenticate(
    credentials: AuthProviderCredentials,
  ): Promise<AuthProviderTokens>;
}
