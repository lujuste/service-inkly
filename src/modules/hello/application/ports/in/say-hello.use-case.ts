import type { SayHelloInputDto } from '../../dtos/say-hello.input.dto';
import type { SayHelloOutputDto } from '../../dtos/say-hello.output.dto';

export abstract class SayHelloUseCase {
  abstract execute(input: SayHelloInputDto): Promise<SayHelloOutputDto>;
}
