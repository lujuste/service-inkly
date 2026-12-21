import type { AuthStartInputDto } from '../../dtos/auth-start.input.dto';
import type { AuthenticatedSession } from '../../../domain/entities/authenticated-session.entity';

export abstract class AuthStartUseCase {
  abstract execute(input: AuthStartInputDto): Promise<AuthenticatedSession>;
}
