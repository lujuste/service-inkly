import type { Greeting } from '@modules/hello/domain/entities/greeting.entity';

export class HelloResponseDto {
  private constructor(
    public readonly id: string,
    public readonly recipient: string,
    public readonly message: string,
    public readonly createdAt: string,
  ) {}

  static from(greeting: Greeting): HelloResponseDto {
    return new HelloResponseDto(
      greeting.id,
      greeting.recipient.value,
      greeting.message,
      greeting.createdAt.toISOString(),
    );
  }
}
