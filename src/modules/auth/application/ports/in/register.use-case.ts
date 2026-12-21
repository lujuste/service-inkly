import type { RegisterInputDto } from '../../dtos/register.input.dto';
import type { AuthenticatedSession } from '../../../domain/entities/authenticated-session.entity';

export abstract class RegisterUseCase {
  abstract execute(input: RegisterInputDto): Promise<AuthenticatedSession>;
}
