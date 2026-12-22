import { registerAs } from '@nestjs/config';
import { NodeEnvironment } from './environment.validation';

export interface AppConfig {
  readonly name: string;
  readonly environment: NodeEnvironment;
  readonly port: number;
  readonly apiPrefix: string;
  readonly jwtSecret: string;
}

export const appConfig = registerAs('app', (): AppConfig => ({
  name: process.env.APP_NAME ?? 'inkly-server',
  environment:
    (process.env.NODE_ENV as NodeEnvironment | undefined) ??
    NodeEnvironment.DEVELOPMENT,
  port: Number(process.env.PORT ?? 3000),
  apiPrefix: process.env.API_PREFIX ?? 'api/v1',
  jwtSecret: process.env.JWT_SECRET as string,
}));
