export class ApiResponseDto<T> {
  private constructor(public readonly data: T) {}

  static success<T>(data: T): ApiResponseDto<T> {
    return new ApiResponseDto(data);
  }
}
