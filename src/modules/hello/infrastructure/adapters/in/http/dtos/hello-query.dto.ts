import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class HelloQueryDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;
}
