import { Module } from '@nestjs/common';
import { SharedModule } from '@shared/shared.module';
import { AuthStartUseCase } from './application/ports/in/auth-start.use-case';
import { AuthController } from './infrastructure/adapters/http/auth-start.controller';
import { authProviders } from './infrastructure/providers/auth-providers.provider';

@Module({
  imports: [SharedModule],
  controllers: [AuthController],
  providers: [...authProviders],
  exports: [AuthStartUseCase],
})
export class AuthModule {}
