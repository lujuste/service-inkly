import { AuthController } from './auth-start.controller';

describe('AuthController', () => {
  it('maps the request to the use case and wraps its output', async () => {
    const output = {
      session: {
        id: 'raw-session-id',
        expiresAt: new Date('2026-12-27T12:00:00.000Z'),
      },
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
    expect(response).toEqual({
      data: { expiresAt: '2026-12-27T12:00:00.000Z' },
    });
  });
});
