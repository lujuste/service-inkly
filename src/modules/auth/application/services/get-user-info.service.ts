import type { GetUserInfoInputDto } from '../dtos/get-user-info.input.dto';
import type { GetUserInfoUseCase } from '../ports/in/get-user-info.use-case';
import type { UserRepositoryPort } from '../ports/out/user.repository.port';
import type { User } from '../../domain/entities/user.entity';
import { UserNotFoundError } from '../../domain/errors/user-not-found.error';

export class GetUserInfoService implements GetUserInfoUseCase {
  constructor(private readonly users: UserRepositoryPort) {}

  async execute({ userId }: GetUserInfoInputDto): Promise<User> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new UserNotFoundError();
    }

    return user;
  }
}
