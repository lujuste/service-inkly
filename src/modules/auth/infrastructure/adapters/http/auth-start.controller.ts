import {
  Controller,
  Body,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseFilters,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthEndUseCase } from '@modules/auth/application/ports/in/auth-end.use-case';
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
import {
  clearAuthSessionCookie,
  readAuthSessionCookie,
  setAuthSessionCookie,
} from './set-auth-session-cookie';
import { InvalidSessionError } from '@modules/auth/domain/errors/invalid-session.error';

@Controller('auth')
@UseFilters(AuthExceptionFilter)
export class AuthController {
  constructor(
    private readonly authStartUseCase: AuthStartUseCase,
    private readonly authEndUseCase: AuthEndUseCase,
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

    setAuthSessionCookie(response, authenticatedSession, this.environment());

    return ApiResponseDto.success(
      AuthStartResponseDto.from(authenticatedSession),
    );
  }

  @Post('end')
  @HttpCode(HttpStatus.NO_CONTENT)
  async endAuth(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const sessionId = readAuthSessionCookie(request);

    if (!sessionId) {
      throw new InvalidSessionError('idHash');
    }

    try {
      await this.authEndUseCase.execute({ idHash: sessionId });
    } finally {
      clearAuthSessionCookie(response, this.environment());
    }
  }

  private environment(): NodeEnvironment {
    return this.configService.getOrThrow<NodeEnvironment>('app.environment');
  }
}
