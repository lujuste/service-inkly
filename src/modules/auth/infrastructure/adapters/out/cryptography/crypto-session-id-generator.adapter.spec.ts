import { CryptoSessionIdGeneratorAdapter } from './crypto-session-id-generator.adapter';

describe('CryptoSessionIdGeneratorAdapter', () => {
  it('generates an opaque 32-byte id and its SHA-256 hash', () => {
    const generator = new CryptoSessionIdGeneratorAdapter();

    const generated = generator.generate();

    expect(generated.id).toMatch(/^[\w-]{43}$/);
    expect(generated.hash).toBe(generator.hash(generated.id));
    expect(generated.hash).toMatch(/^[\w-]{43}$/);
    expect(generated.hash).not.toBe(generated.id);
  });

  it('generates a new id on every call', () => {
    const generator = new CryptoSessionIdGeneratorAdapter();

    expect(generator.generate().id).not.toBe(generator.generate().id);
  });
});
