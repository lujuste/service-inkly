export class ErrorResponseDto {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    public readonly message: string,
    public readonly timestamp: string,
    public readonly path: string,
  ) {}
}
