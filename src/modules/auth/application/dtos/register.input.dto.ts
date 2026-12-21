export interface RegisterInputDto {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly channel?: 'web' | 'mobile-app';
}
