import {
  Controller,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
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
  setAuthSessionCookie,
} from './set-auth-session-cookie';
import { resolveAuthChannel } from './resolve-auth-channel';
import { AuthSessionGuard } from '@shared/infrastructure/http/guards/auth-session.guard';
import { CurrentSession } from '@shared/infrastructure/http/decorators/current-session.decorator';
import type { AuthenticatedSessionContext } from '@shared/infrastructure/http/dtos/authenticated-request';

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
    @Headers('x-channel') channelHeader?: string,
  ): Promise<ApiResponseDto<AuthStartResponseDto>> {
    const channel = resolveAuthChannel(channelHeader);
    const authenticatedSession = await this.authStartUseCase.execute({
      email: body.email,
      password: body.password,
      channel,
    });

    if (channel === 'web') {
      setAuthSessionCookie(response, authenticatedSession, this.environment());
    }

    return ApiResponseDto.success(
      AuthStartResponseDto.from(authenticatedSession),
    );
  }

  @Post('end')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthSessionGuard)
  async endAuth(
    @CurrentSession() session: AuthenticatedSessionContext,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    try {
      await this.authEndUseCase.execute({ idHash: session.idHash });
    } finally {
      if (session.channel === 'web') {
        clearAuthSessionCookie(response, this.environment());
      }
    }
  }

  private environment(): NodeEnvironment {
    return this.configService.getOrThrow<NodeEnvironment>('app.environment');
  }
}
