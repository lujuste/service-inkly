import { createHash, randomBytes } from 'node:crypto';
import {
  type GeneratedSessionId,
  SessionIdGeneratorPort,
} from '@modules/auth/application/ports/out/session-id-generator.port';

const SESSION_ID_BYTES = 32;

export class CryptoSessionIdGeneratorAdapter implements SessionIdGeneratorPort {
  generate(): GeneratedSessionId {
    const id = randomBytes(SESSION_ID_BYTES).toString('base64url');

    return { id, hash: this.hash(id) };
  }

  hash(id: string): string {
    return createHash('sha256').update(id).digest('base64url');
  }
}
