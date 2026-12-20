import { AuthController } from './auth-start.controller';

describe('AuthController', () => {
  it('maps the request to the use case and wraps its output', async () => {
    const output = {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    };
    const authStartUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    };
    const controller = new AuthController(authStartUseCase);

    const response = await controller.startAuth({
      email: 'user@example.com',
      password: 'secret',
    });

    expect(authStartUseCase.execute).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
    });
    expect(response).toEqual({ data: output });
  });
});
