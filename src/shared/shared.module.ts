import { Module } from '@nestjs/common';
import { ClockPort } from './application/ports/clock.port';
import { IdGeneratorPort } from './application/ports/id-generator.port';
import { SystemClockAdapter } from './infrastructure/adapters/system-clock.adapter';
import { UuidGeneratorAdapter } from './infrastructure/adapters/uuid-generator.adapter';
import { HttpClientModule } from './infrastructure/http-client/http-client.module';

@Module({
  imports: [HttpClientModule],
  providers: [
    {
      provide: ClockPort,
      useClass: SystemClockAdapter,
    },
    {
      provide: IdGeneratorPort,
      useClass: UuidGeneratorAdapter,
    },
  ],
  exports: [ClockPort, IdGeneratorPort, HttpClientModule],
})
export class SharedModule {}
