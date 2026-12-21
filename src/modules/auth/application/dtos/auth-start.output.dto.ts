export interface AuthStartOutputDto {
  readonly session: {
    readonly id: string;
    readonly expiresAt: Date;
  };
}
