import type { AuthStartInputDto } from '../dtos/auth-start.input.dto';
import type { AuthStartOutputDto } from '../dtos/auth-start.output.dto';
import { AuthStartUseCase } from '../ports/in/auth-start.use-case';

export class AuthStartService implements AuthStartUseCase {
  execute(input: AuthStartInputDto): Promise<AuthStartOutputDto> {
    void input;

    return Promise.reject(
      new Error('AuthStartService.execute is not implemented'),
    );
  }
}
