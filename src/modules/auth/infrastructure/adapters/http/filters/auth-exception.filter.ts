import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { InvalidCredentialsError } from '@modules/auth/domain/errors/invalid-credentials.error';
import { UserNotFoundError } from '@modules/auth/domain/errors/user-not-found.error';
import { ErrorResponseDto } from '@shared/infrastructure/http/dtos/error-response.dto';

type AuthHttpError =
  EmailAlreadyInUseError | InvalidCredentialsError | UserNotFoundError;

@Catch(EmailAlreadyInUseError, InvalidCredentialsError, UserNotFoundError)
export class AuthExceptionFilter implements ExceptionFilter<AuthHttpError> {
  catch(exception: AuthHttpError, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const statusCode = this.statusFor(exception);

    response
      .status(statusCode)
      .json(
        new ErrorResponseDto(
          statusCode,
          exception.code,
          exception.message,
          new Date().toISOString(),
          request.url,
        ),
      );
  }

  private statusFor(exception: AuthHttpError): HttpStatus {
    if (exception instanceof InvalidCredentialsError) {
      return HttpStatus.UNAUTHORIZED;
    }

    if (exception instanceof UserNotFoundError) {
      return HttpStatus.NOT_FOUND;
    }

    return HttpStatus.CONFLICT;
  }
}
