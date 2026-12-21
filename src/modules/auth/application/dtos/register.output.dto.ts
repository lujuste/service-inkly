export interface RegisterOutputDto {
  readonly user: {
    readonly id: string;
    readonly name: string;
    readonly email: string;
  };
  readonly session: {
    readonly id: string;
    readonly expiresAt: Date;
  };
}
