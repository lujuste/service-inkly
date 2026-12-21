import { NodeEnvironment } from './environment.validation';

const supportedEnvironments = new Set<string>(Object.values(NodeEnvironment));

export function getEnvironmentFilePaths(
  environment = process.env.NODE_ENV,
): string[] {
  const selectedEnvironment = supportedEnvironments.has(environment ?? '')
    ? environment
    : NodeEnvironment.DEVELOPMENT;

  return [
    `.env.${selectedEnvironment}.local`,
    `.env.${selectedEnvironment}`,
    '.env.local',
    '.env',
  ];
}
