import { InvalidAuthSessionError } from '../../domain/errors/invalid-auth-session.error';
import { AuthStartService } from './auth-start.service';

describe('AuthStartService', () => {
  it('authenticates the credentials and returns a valid session', async () => {
    const password = '  password with spaces  ';
    const authProvider = {
      authenticate: jest.fn().mockResolvedValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      }),
    };
    const service = new AuthStartService(authProvider);

    const output = await service.execute({
      email: 'user@example.com',
      password,
    });

    expect(authProvider.authenticate).toHaveBeenCalledTimes(1);
    expect(authProvider.authenticate).toHaveBeenCalledWith({
      email: 'user@example.com',
      password,
    });
    expect(output).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
  });

  it('rejects invalid tokens returned by the provider', async () => {
    const authProvider = {
      authenticate: jest.fn().mockResolvedValue({
        accessToken: '',
        refreshToken: 'refresh-token',
      }),
    };
    const service = new AuthStartService(authProvider);

    await expect(
      service.execute({ email: 'user@example.com', password: 'secret' }),
    ).rejects.toBeInstanceOf(InvalidAuthSessionError);
  });

  it('propagates provider errors without wrapping credentials', async () => {
    const providerError = new Error('Invalid credentials');
    const authProvider = {
      authenticate: jest.fn().mockRejectedValue(providerError),
    };
    const service = new AuthStartService(authProvider);

    await expect(
      service.execute({ email: 'user@example.com', password: 'secret' }),
    ).rejects.toBe(providerError);
  });
});
