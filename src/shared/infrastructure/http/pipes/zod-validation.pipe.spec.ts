import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { authStartRequestSchema } from '@modules/auth/infrastructure/adapters/http/dtos/auth-start.request.dto';
import { ZodValidationPipe } from './zod-validation.pipe';

interface ValidationErrorResponse {
  readonly statusCode: number;
  readonly code: string;
  readonly message: string;
  readonly errors: readonly {
    readonly code: string;
    readonly path: string;
    readonly message: string;
  }[];
}

function captureBadRequest(action: () => unknown): BadRequestException {
  try {
    action();
  } catch (error: unknown) {
    if (error instanceof BadRequestException) {
      return error;
    }

    throw error;
  }

  throw new Error('Expected validation to fail');
}

function getErrorResponse(
  exception: BadRequestException,
): ValidationErrorResponse {
  const response = exception.getResponse();

  if (typeof response === 'string') {
    throw new Error('Expected a structured validation response');
  }

  return response as unknown as ValidationErrorResponse;
}

describe('ZodValidationPipe', () => {
  it('returns the value transformed by the schema', () => {
    const schema = z.strictObject({ name: z.string().trim() });
    const pipe = new ZodValidationPipe(schema);

    expect(pipe.transform({ name: '  Inkly  ' })).toEqual({ name: 'Inkly' });
  });

  it('returns structured errors without exposing the received password', () => {
    const pipe = new ZodValidationPipe(authStartRequestSchema);
    const password = 'a-password-that-must-not-leak';

    const exception = captureBadRequest(() =>
      pipe.transform({
        email: 'invalid-email',
        password,
        unexpected: true,
      }),
    );
    const response = getErrorResponse(exception);

    expect(response).toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
    });
    expect(response.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'email' }),
        expect.objectContaining({ path: '' }),
      ]),
    );
    expect(JSON.stringify(response)).not.toContain(password);
  });

  it('identifies a missing password by its field path', () => {
    const pipe = new ZodValidationPipe(authStartRequestSchema);

    const exception = captureBadRequest(() =>
      pipe.transform({ email: 'user@example.com' }),
    );
    const response = getErrorResponse(exception);

    expect(response.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: 'password' })]),
    );
  });
});
