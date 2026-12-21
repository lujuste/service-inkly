import { Argon2PasswordHasherAdapter } from './argon2-password-hasher.adapter';

describe('Argon2PasswordHasherAdapter', () => {
  it('hashes with Argon2id and verifies the password', async () => {
    const hasher = new Argon2PasswordHasherAdapter();

    const hash = await hasher.hash('secret-password');

    expect(hash).toMatch(/^\$argon2id\$/);
    await expect(hasher.verify('secret-password', hash)).resolves.toBe(true);
    await expect(hasher.verify('wrong-password', hash)).resolves.toBe(false);
  });

  it('performs a dummy verification when no user hash is available', async () => {
    const hasher = new Argon2PasswordHasherAdapter();

    await expect(hasher.verify('any-password', null)).resolves.toBe(false);
  });
});
