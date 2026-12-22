import {
  Body,
  Controller,
  Headers,
  Post,
  Res,
  UseFilters,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { RegisterUseCase } from '@modules/auth/application/ports/in/register.use-case';
import { NodeEnvironment } from '@shared/config/environment.validation';
import { ApiResponseDto } from '@shared/infrastructure/http/dtos/api-response.dto';
import { ZodValidationPipe } from '@shared/infrastructure/http/pipes/zod-validation.pipe';
import {
  registerRequestSchema,
  type RegisterRequestDto,
} from './dtos/register.request.dto';
import { RegisterResponseDto } from './dtos/register.response.dto';
import { AuthExceptionFilter } from './filters/auth-exception.filter';
import { setAuthSessionCookie } from './set-auth-session-cookie';
import { resolveAuthChannel } from './resolve-auth-channel';

@Controller('auth')
@UseFilters(AuthExceptionFilter)
export class RegisterController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerRequestSchema))
    body: RegisterRequestDto,
    @Res({ passthrough: true }) response: Response,
    @Headers('x-channel') channelHeader?: string,
  ): Promise<ApiResponseDto<RegisterResponseDto>> {
    const channel = resolveAuthChannel(channelHeader);
    const authenticatedSession = await this.registerUseCase.execute({
      ...body,
      channel,
    });
    const environment =
      this.configService.getOrThrow<NodeEnvironment>('app.environment');

    if (channel === 'web') {
      setAuthSessionCookie(response, authenticatedSession, environment);
    }

    return ApiResponseDto.success(
      RegisterResponseDto.from(authenticatedSession),
    );
  }
}
