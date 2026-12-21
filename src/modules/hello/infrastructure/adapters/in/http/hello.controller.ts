import { Controller, Get, Query } from '@nestjs/common';
import { SayHelloUseCase } from '@modules/hello/application/ports/in/say-hello.use-case';
import { ApiResponseDto } from '@shared/infrastructure/http/dtos/api-response.dto';
import { HelloQueryDto } from './dtos/hello-query.dto';
import { HelloResponseDto } from './dtos/hello-response.dto';

@Controller('hello')
export class HelloController {
  constructor(private readonly sayHelloUseCase: SayHelloUseCase) {}

  @Get()
  async sayHello(
    @Query() query: HelloQueryDto,
  ): Promise<ApiResponseDto<HelloResponseDto>> {
    const greeting = await this.sayHelloUseCase.execute({ name: query.name });

    return ApiResponseDto.success(HelloResponseDto.from(greeting));
  }
}
