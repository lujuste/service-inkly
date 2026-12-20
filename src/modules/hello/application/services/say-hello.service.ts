import { ClockPort } from '../../../../shared/application/ports/clock.port';
import { IdGeneratorPort } from '../../../../shared/application/ports/id-generator.port';
import { Greeting } from '../../domain/entities/greeting.entity';
import { RecipientName } from '../../domain/value-objects/recipient-name.value-object';
import type { SayHelloInputDto } from '../dtos/say-hello.input.dto';
import type { SayHelloOutputDto } from '../dtos/say-hello.output.dto';
import { SayHelloUseCase } from '../ports/in/say-hello.use-case';

const DEFAULT_RECIPIENT = 'Mundo';

export class SayHelloService implements SayHelloUseCase {
  constructor(
    private readonly clock: ClockPort,
    private readonly idGenerator: IdGeneratorPort,
  ) {}

  execute(input: SayHelloInputDto): Promise<SayHelloOutputDto> {
    const recipient = RecipientName.create(input.name ?? DEFAULT_RECIPIENT);
    const greeting = Greeting.create({
      id: this.idGenerator.generate(),
      recipient,
      createdAt: this.clock.now(),
    });

    return Promise.resolve({
      id: greeting.id,
      recipient: greeting.recipient.value,
      message: greeting.message,
      createdAt: greeting.createdAt,
    });
  }
}
