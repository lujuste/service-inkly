export interface SayHelloOutputDto {
  readonly id: string;
  readonly recipient: string;
  readonly message: string;
  readonly createdAt: Date;
}
