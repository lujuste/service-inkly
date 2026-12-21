import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { EmailAlreadyInUseError } from '@modules/auth/domain/errors/email-already-in-use.error';
import { InvalidCredentialsError } from '@modules/auth/domain/errors/invalid-credentials.error';
import { ErrorResponseDto } from '@shared/infrastructure/http/dtos/error-response.dto';

type AuthHttpError = EmailAlreadyInUseError | InvalidCredentialsError;

@Catch(EmailAlreadyInUseError, InvalidCredentialsError)
export class AuthExceptionFilter implements ExceptionFilter<AuthHttpError> {
  catch(exception: AuthHttpError, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const statusCode =
      exception instanceof InvalidCredentialsError
        ? HttpStatus.UNAUTHORIZED
        : HttpStatus.CONFLICT;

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
}
