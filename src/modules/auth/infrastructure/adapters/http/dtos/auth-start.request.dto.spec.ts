import { authStartRequestSchema } from './auth-start.request.dto';

describe('authStartRequestSchema', () => {
  it('normalizes the email without changing the password', () => {
    const password = '  password with spaces  ';

    const result = authStartRequestSchema.parse({
      email: '  user@example.com  ',
      password,
    });

    expect(result).toEqual({
      email: 'user@example.com',
      password,
    });
  });

  it.each([
    { email: 'invalid-email', password: 'secret' },
    { email: 'user@example.com', password: '' },
    { email: 'user@example.com' },
    { email: 'user@example.com', password: 'secret', extra: true },
  ])('rejects an invalid body: %p', (body) => {
    expect(authStartRequestSchema.safeParse(body).success).toBe(false);
  });
});
