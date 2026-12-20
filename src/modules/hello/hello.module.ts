import { Module, type Provider } from '@nestjs/common';
import { ClockPort } from '../../shared/application/ports/clock.port';
import { IdGeneratorPort } from '../../shared/application/ports/id-generator.port';
import { SharedModule } from '../../shared/shared.module';
import { SayHelloUseCase } from './application/ports/in/say-hello.use-case';
import { SayHelloService } from './application/services/say-hello.service';
import { HelloController } from './infrastructure/adapters/in/http/hello.controller';

const sayHelloUseCaseProvider: Provider = {
  provide: SayHelloUseCase,
  useFactory: (clock: ClockPort, idGenerator: IdGeneratorPort) =>
    new SayHelloService(clock, idGenerator),
  inject: [ClockPort, IdGeneratorPort],
};

@Module({
  imports: [SharedModule],
  controllers: [HelloController],
  providers: [sayHelloUseCaseProvider],
  exports: [SayHelloUseCase],
})
export class HelloModule {}
