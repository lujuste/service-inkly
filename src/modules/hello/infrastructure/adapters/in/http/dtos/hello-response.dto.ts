import type { SayHelloOutputDto } from '@modules/hello/application/dtos/say-hello.output.dto';

export class HelloResponseDto {
  private constructor(
    public readonly id: string,
    public readonly recipient: string,
    public readonly message: string,
    public readonly createdAt: string,
  ) {}

  static from(output: SayHelloOutputDto): HelloResponseDto {
    return new HelloResponseDto(
      output.id,
      output.recipient,
      output.message,
      output.createdAt.toISOString(),
    );
  }
}
