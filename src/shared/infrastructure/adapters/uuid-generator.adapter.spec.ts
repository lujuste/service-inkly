import { UuidGeneratorAdapter } from './uuid-generator.adapter';

describe('UuidGeneratorAdapter', () => {
  it('generates unique UUIDs', () => {
    const adapter = new UuidGeneratorAdapter();
    const firstId = adapter.generate();
    const secondId = adapter.generate();

    expect(firstId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(secondId).not.toBe(firstId);
  });
});
