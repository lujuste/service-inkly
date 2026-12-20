import { RecipientName } from './recipient-name.value-object';

describe('RecipientName', () => {
  describe('create', () => {
    it.each([
      ['  Lucas   Juste  ', 'Lucas Juste'],
      ['\tLucas\nJuste\t', 'Lucas Juste'],
    ])('normalizes whitespace in %p', (rawName, expectedName) => {
      const recipientName = RecipientName.create(rawName);

      expect(recipientName.value).toBe(expectedName);
    });

    it.each(['', '   ', '\t\n'])('rejects an empty name (%p)', (rawName) => {
      expect(() => RecipientName.create(rawName)).toThrow();
    });

    it('accepts a name at the 100 character boundary', () => {
      const rawName = 'a'.repeat(100);

      expect(RecipientName.create(rawName).value).toHaveLength(100);
    });

    it('rejects a name longer than 100 characters', () => {
      const rawName = 'a'.repeat(101);

      expect(() => RecipientName.create(rawName)).toThrow();
    });
  });
});
