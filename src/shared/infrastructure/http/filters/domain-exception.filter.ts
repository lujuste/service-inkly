import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { DomainError } from '../../../domain/errors/domain.error';
import { ErrorResponseDto } from '../dtos/error-response.dto';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter<DomainError> {
  catch(exception: DomainError, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const statusCode = HttpStatus.UNPROCESSABLE_ENTITY;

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
