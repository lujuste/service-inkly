import type { Greeting } from '@modules/hello/domain/entities/greeting.entity';
import type { SayHelloInputDto } from '../../dtos/say-hello.input.dto';

export abstract class SayHelloUseCase {
  abstract execute(input: SayHelloInputDto): Promise<Greeting>;
}
