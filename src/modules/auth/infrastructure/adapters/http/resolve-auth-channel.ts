import type { SessionTokenChannel } from '@modules/auth/application/ports/out/session-token-signer.port';

export function resolveAuthChannel(
  channelHeader: string | undefined,
): SessionTokenChannel {
  return channelHeader === 'mobile-app' ? 'mobile-app' : 'web';
}
