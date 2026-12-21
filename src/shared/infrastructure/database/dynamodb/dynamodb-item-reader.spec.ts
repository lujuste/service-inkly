import {
  InvalidDynamoDbItemError,
  readRequiredInteger,
  readRequiredIsoDate,
  readRequiredString,
} from './dynamodb-item-reader';

describe('DynamoDB item reader', () => {
  it('reads supported values', () => {
    const item = {
      id: 'user-id',
      expiresAt: 1_797_946_154,
      createdAt: '2026-12-20T12:00:00.000Z',
    };

    expect(readRequiredString(item, 'id')).toBe('user-id');
    expect(readRequiredInteger(item, 'expiresAt')).toBe(1_797_946_154);
    expect(readRequiredIsoDate(item, 'createdAt')).toEqual(
      new Date('2026-12-20T12:00:00.000Z'),
    );
  });

  it.each([
    ['empty', () => readRequiredString({ value: ' ' }, 'value')],
    ['non-integer', () => readRequiredInteger({ value: 1.5 }, 'value')],
    ['invalid date', () => readRequiredIsoDate({ value: 'invalid' }, 'value')],
  ])('rejects an %s attribute', (_scenario, read) => {
    expect(read).toThrow(InvalidDynamoDbItemError);
  });
});
