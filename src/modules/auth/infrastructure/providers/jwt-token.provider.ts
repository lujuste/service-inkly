import type { Provider } from '@nestjs/common';
import { SessionTokenSignerPort } from '@modules/auth/application/ports/out/session-token-signer.port';
import { JwtSessionTokenSigner } from '@modules/auth/application/ports/out/jwt-session-token-signer';

export const sessionTokenSignerProvider: Provider = {
  provide: SessionTokenSignerPort,
  useClass: JwtSessionTokenSigner,
};
