import type { Provider } from '@nestjs/common';
import { GetUserInfoUseCase } from '@modules/auth/application/ports/in/get-user-info.use-case';
import { UserRepositoryPort } from '@modules/auth/application/ports/out/user.repository.port';
import { GetUserInfoService } from '@modules/auth/application/services/get-user-info.service';

export const getUserInfoUseCaseProvider: Provider = {
  provide: GetUserInfoUseCase,
  useFactory: (users: UserRepositoryPort) => new GetUserInfoService(users),
  inject: [UserRepositoryPort],
};
