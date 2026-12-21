import type { SessionRepositoryPort } from '../ports/out/session.repository.port';
import type { SessionIdGeneratorPort } from '../ports/out/session-id-generator.port';
import { AuthEndService } from './auth-end.service';

function setup(): {
  readonly service: AuthEndService;
  readonly deleteByIdHash: jest.Mock;
  readonly hashSessionId: jest.Mock;
} {
  const deleteByIdHash = jest.fn().mockResolvedValue(undefined);
  const hashSessionId = jest
    .fn((sessionId: string) => `hash-of:${sessionId}`)
    .mockName('hashSessionId');
  const sessions: SessionRepositoryPort = {
    save: jest.fn(),
    findByIdHash: jest.fn(),
    deleteByIdHash,
  };
  const sessionIds: SessionIdGeneratorPort = {
    generate: jest.fn(),
    hash: hashSessionId,
  };

  return {
    service: new AuthEndService(sessions, sessionIds),
    deleteByIdHash,
    hashSessionId,
  };
}

describe('AuthEndService', () => {
  it('hashes the opaque session id and deletes the persisted session', async () => {
    const { service, deleteByIdHash, hashSessionId } = setup();

    await service.execute({ idHash: 'raw-session-id' });

    expect(hashSessionId).toHaveBeenCalledWith('raw-session-id');
    expect(deleteByIdHash).toHaveBeenCalledWith('hash-of:raw-session-id');
  });

  it('does nothing when the session id is empty', async () => {
    const { service, deleteByIdHash, hashSessionId } = setup();

    await expect(service.execute({ idHash: '' })).resolves.toBeUndefined();

    expect(hashSessionId).not.toHaveBeenCalled();
    expect(deleteByIdHash).not.toHaveBeenCalled();
  });

  it('propagates a persistence failure', async () => {
    const { service, deleteByIdHash } = setup();
    const error = new Error('DynamoDB unavailable');
    deleteByIdHash.mockRejectedValueOnce(error);

    await expect(service.execute({ idHash: 'raw-session-id' })).rejects.toBe(
      error,
    );
  });
});
