import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseFilters,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { AuthStartUseCase } from '@modules/auth/application/ports/in/auth-start.use-case';
import { NodeEnvironment } from '@shared/config/environment.validation';
import { ApiResponseDto } from '@shared/infrastructure/http/dtos/api-response.dto';
import { ZodValidationPipe } from '@shared/infrastructure/http/pipes/zod-validation.pipe';
import {
  authStartRequestSchema,
  type AuthStartRequestDto,
} from './dtos/auth-start.request.dto';
import { AuthStartResponseDto } from './dtos/auth-start.response.dto';
import { AuthExceptionFilter } from './filters/auth-exception.filter';
import { setAuthSessionCookie } from './set-auth-session-cookie';

@Controller('auth')
@UseFilters(AuthExceptionFilter)
export class AuthController {
  constructor(
    private readonly authStartUseCase: AuthStartUseCase,
    private readonly configService: ConfigService,
  ) {}

  @Post('start')
  @HttpCode(HttpStatus.OK)
  async startAuth(
    @Body(new ZodValidationPipe(authStartRequestSchema))
    body: AuthStartRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ApiResponseDto<AuthStartResponseDto>> {
    const authenticatedSession = await this.authStartUseCase.execute({
      email: body.email,
      password: body.password,
    });
    const environment =
      this.configService.getOrThrow<NodeEnvironment>('app.environment');

    setAuthSessionCookie(response, authenticatedSession, environment);

    return ApiResponseDto.success(
      AuthStartResponseDto.from(authenticatedSession),
    );
  }
}
