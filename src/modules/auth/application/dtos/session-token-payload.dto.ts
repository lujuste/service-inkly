export interface SessionTokenPayload {
  sub: string; // userId
  jti: string; // idHash da sessão (chave no DynamoDB)
  iat: number;
  exp: number; // expiração da sessão (epoch segundos)
  channel: 'web' | 'mobile-app';
}
