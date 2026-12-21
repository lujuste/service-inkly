import type { RegisterInputDto } from '../../dtos/register.input.dto';
import type { RegisterOutputDto } from '../../dtos/register.output.dto';

export abstract class RegisterUseCase {
  abstract execute(input: RegisterInputDto): Promise<RegisterOutputDto>;
}
