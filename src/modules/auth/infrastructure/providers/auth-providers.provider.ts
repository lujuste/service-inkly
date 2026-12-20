import type { Provider } from '@nestjs/common';
import { AuthStartUseCase } from '../../application/ports/in/auth-start.use-case';
import { AuthProviderPort } from '../../application/ports/out/auth-provider.port';
import { AuthStartService } from '../../application/services/auth-start.service';
import { InMemoryAuthProvider } from './in-memory-auth.provider';

export const authProviders: Provider[] = [
  { provide: AuthProviderPort, useClass: InMemoryAuthProvider },
  {
    provide: AuthStartUseCase,
    useFactory: (authProvider: AuthProviderPort) =>
      new AuthStartService(authProvider),
    inject: [AuthProviderPort],
  },
];
