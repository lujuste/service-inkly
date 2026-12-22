import { getEnvironmentFilePaths } from './environment-files';

describe('getEnvironmentFilePaths', () => {
  it.each(['development', 'test', 'production'])(
    'prioritizes the local file for %s',
    (environment) => {
      expect(getEnvironmentFilePaths(environment)).toEqual([
        `.env.${environment}.local`,
        `.env.${environment}`,
        '.env.local',
        '.env',
      ]);
    },
  );

  it('falls back to development for an unsupported environment', () => {
    expect(getEnvironmentFilePaths('unsupported')).toEqual([
      '.env.development.local',
      '.env.development',
      '.env.local',
      '.env',
    ]);
  });
});
