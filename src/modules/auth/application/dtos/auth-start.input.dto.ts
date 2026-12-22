export interface AuthStartInputDto {
  email: string;
  password: string;
  channel?: 'web' | 'mobile-app';
}
