import type { SessionRepositoryPort } from '../ports/out/session.repository.port';
import { AuthEndService } from './auth-end.service';

function setup(): {
  readonly service: AuthEndService;
  readonly deleteByIdHash: jest.Mock;
} {
  const deleteByIdHash = jest.fn().mockResolvedValue(undefined);
  const sessions: SessionRepositoryPort = {
    save: jest.fn(),
    findByIdHash: jest.fn(),
    deleteByIdHash,
  };

  return {
    service: new AuthEndService(sessions),
    deleteByIdHash,
  };
}

describe('AuthEndService', () => {
  it('deletes the validated persisted session hash', async () => {
    const { service, deleteByIdHash } = setup();

    await service.execute({ idHash: 'session-id-hash' });

    expect(deleteByIdHash).toHaveBeenCalledWith('session-id-hash');
  });

  it('does nothing when the session hash is empty', async () => {
    const { service, deleteByIdHash } = setup();

    await expect(service.execute({ idHash: '' })).resolves.toBeUndefined();

    expect(deleteByIdHash).not.toHaveBeenCalled();
  });

  it('propagates a persistence failure', async () => {
    const { service, deleteByIdHash } = setup();
    const error = new Error('DynamoDB unavailable');
    deleteByIdHash.mockRejectedValueOnce(error);

    await expect(service.execute({ idHash: 'session-id-hash' })).rejects.toBe(
      error,
    );
  });
});
