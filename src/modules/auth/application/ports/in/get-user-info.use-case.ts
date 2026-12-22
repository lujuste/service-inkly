import type { User } from '@modules/auth/domain/entities/user.entity';
import type { GetUserInfoInputDto } from '../../dtos/get-user-info.input.dto';

export abstract class GetUserInfoUseCase {
  abstract execute(input: GetUserInfoInputDto): Promise<User>;
}
