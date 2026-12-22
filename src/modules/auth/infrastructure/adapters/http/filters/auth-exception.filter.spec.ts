import { type ArgumentsHost, HttpStatus } from '@nestjs/common';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { InvalidCredentialsError } from '@modules/auth/domain/errors/invalid-credentials.error';
import { UserNotFoundError } from '@modules/auth/domain/errors/user-not-found.error';
import { AuthExceptionFilter } from './auth-exception.filter';

describe('AuthExceptionFilter', () => {
  it.each([
    [new InvalidCredentialsError(), HttpStatus.UNAUTHORIZED],
    [new EmailAlreadyInUseError(), HttpStatus.CONFLICT],
    [new UserNotFoundError(), HttpStatus.NOT_FOUND],
  ])('maps %s to its HTTP status', (error, expectedStatus) => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/api/v1/auth/start' }),
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;

    new AuthExceptionFilter().catch(error, host);

    expect(status).toHaveBeenCalledWith(expectedStatus);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: expectedStatus,
        code: error.code,
        message: error.message,
        path: '/api/v1/auth/start',
      }),
    );
  });
});
