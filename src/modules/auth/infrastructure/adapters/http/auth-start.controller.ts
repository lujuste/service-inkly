import { Body, Controller, Post } from '@nestjs/common';
import { AuthStartUseCase } from '@modules/auth/application/ports/in/auth-start.use-case';
import { ApiResponseDto } from '@shared/infrastructure/http/dtos/api-response.dto';
import { ZodValidationPipe } from '@shared/infrastructure/http/pipes/zod-validation.pipe';
import {
  authStartRequestSchema,
  type AuthStartRequestDto,
} from './dtos/auth-start.request.dto';
import { AuthStartResponseDto } from './dtos/auth-start.response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authStartUseCase: AuthStartUseCase) {}

  @Post('start')
  async startAuth(
    @Body(new ZodValidationPipe(authStartRequestSchema))
    body: AuthStartRequestDto,
  ): Promise<ApiResponseDto<AuthStartResponseDto>> {
    const output = await this.authStartUseCase.execute({
      email: body.email,
      password: body.password,
    });

    return ApiResponseDto.success(AuthStartResponseDto.from(output));
  }
}
