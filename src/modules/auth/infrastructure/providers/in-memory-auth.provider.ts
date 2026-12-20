import { Injectable } from '@nestjs/common';
import {
  AuthProviderPort,
  type AuthProviderCredentials,
  type AuthProviderTokens,
} from '@modules/auth/application/ports/out/auth-provider.port';

@Injectable()
export class InMemoryAuthProvider extends AuthProviderPort {
  authenticate(
    credentials: AuthProviderCredentials,
  ): Promise<AuthProviderTokens> {
    // TODO: trocar pela integração real (Supabase, Cognito, etc.)
    return Promise.resolve({
      accessToken: `fake-access-${credentials.email}`,
      refreshToken: `fake-refresh-${credentials.email}`,
    });
  }
}
