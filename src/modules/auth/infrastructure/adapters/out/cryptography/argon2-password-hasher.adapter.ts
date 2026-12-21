import {
  argon2id,
  hash as createArgon2Hash,
  verify as verifyArgon2Hash,
} from 'argon2';
import { PasswordHasherPort } from '@modules/auth/application/ports/out/password-hasher.port';

const DUMMY_PASSWORD_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$7m8bsLg/UWSKrDQ0CJVDGA$H+1haNBHeRijAsl1iaKjCI/BXzBE7gGTkSf3yfbiVjs';

export class Argon2PasswordHasherAdapter implements PasswordHasherPort {
  hash(plainText: string): Promise<string> {
    return createArgon2Hash(plainText, { type: argon2id });
  }

  async verify(plainText: string, hash: string | null): Promise<boolean> {
    const passwordMatches = await verifyArgon2Hash(
      hash ?? DUMMY_PASSWORD_HASH,
      plainText,
    );

    return hash !== null && passwordMatches;
  }
}
