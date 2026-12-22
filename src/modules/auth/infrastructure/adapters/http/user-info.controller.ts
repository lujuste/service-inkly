import { Controller, Get, UseFilters, UseGuards } from '@nestjs/common';
import { GetUserInfoUseCase } from '@modules/auth/application/ports/in/get-user-info.use-case';
import { ApiResponseDto } from '@shared/infrastructure/http/dtos/api-response.dto';
import type { AuthenticatedSessionContext } from '@shared/infrastructure/http/dtos/authenticated-request';
import { CurrentSession } from '@shared/infrastructure/http/decorators/current-session.decorator';
import { AuthSessionGuard } from '@shared/infrastructure/http/guards/auth-session.guard';
import { UserInfoResponseDto } from './dtos/user-info.response.dto';
import { AuthExceptionFilter } from './filters/auth-exception.filter';

@Controller('account')
@UseGuards(AuthSessionGuard)
@UseFilters(AuthExceptionFilter)
export class UserInfoController {
  constructor(private readonly getUserInfoUseCase: GetUserInfoUseCase) {}

  @Get('userinfo')
  async getUserInfo(
    @CurrentSession() token: AuthenticatedSessionContext,
  ): Promise<ApiResponseDto<UserInfoResponseDto>> {
    const user = await this.getUserInfoUseCase.execute({
      userId: token.userId,
    });

    return ApiResponseDto.success(UserInfoResponseDto.from(user, token));
  }
}
