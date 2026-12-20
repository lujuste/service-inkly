import type { AuthStartInputDto } from '../../dtos/auth-start.input.dto';
import type { AuthStartOutputDto } from '../../dtos/auth-start.output.dto';

export abstract class AuthStartUseCase {
  abstract execute(input: AuthStartInputDto): Promise<AuthStartOutputDto>;
}
