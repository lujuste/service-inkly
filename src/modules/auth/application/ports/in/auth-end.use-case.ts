import type { AuthEndInputDto } from '../../dtos/auth-end.input.dto';

export abstract class AuthEndUseCase {
  abstract execute(input: AuthEndInputDto): Promise<void>;
}
