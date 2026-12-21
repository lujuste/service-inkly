import { registerRequestSchema } from './register.request.dto';

describe('registerRequestSchema', () => {
  it('normalizes name and email without changing the password', () => {
    const password = '  password with spaces  ';

    const result = registerRequestSchema.parse({
      name: '  Lucas Juste  ',
      email: '  Lucas@Example.COM  ',
      password,
    });

    expect(result).toEqual({
      name: 'Lucas Juste',
      email: 'lucas@example.com',
      password,
    });
  });

  it.each([
    { name: 'L', email: 'user@example.com', password: 'password' },
    { name: 'Lucas', email: 'invalid-email', password: 'password' },
    { name: 'Lucas', email: 'user@example.com', password: 'short' },
    {
      name: 'Lucas',
      email: 'user@example.com',
      password: 'password',
      extra: true,
    },
  ])('rejects an invalid body: %p', (body) => {
    expect(registerRequestSchema.safeParse(body).success).toBe(false);
  });
});
