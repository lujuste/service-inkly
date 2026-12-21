import { Greeting } from '@modules/hello/domain/entities/greeting.entity';
import { SayHelloService } from './say-hello.service';

describe('SayHelloService', () => {
  it('creates a greeting using the shared clock and id generator ports', async () => {
    const now = new Date('2026-12-19T12:00:00.000Z');
    const clock = {
      now: jest.fn().mockReturnValue(now),
    };
    const idGenerator = {
      generate: jest.fn().mockReturnValue('hello-id'),
    };
    const service = new SayHelloService(clock, idGenerator);

    const result = await service.execute({ name: '  Lucas   Juste  ' });

    expect(result).toBeInstanceOf(Greeting);
    expect(result.id).toBe('hello-id');
    expect(result.recipient.value).toBe('Lucas Juste');
    expect(result.message).toBe('Olá, Lucas Juste!');
    expect(result.createdAt).toEqual(now);
    expect(clock.now).toHaveBeenCalledTimes(1);
    expect(idGenerator.generate).toHaveBeenCalledTimes(1);
  });

  it('uses Mundo as the default recipient', async () => {
    const service = new SayHelloService(
      { now: () => new Date('2026-12-19T12:00:00.000Z') },
      { generate: () => 'hello-id' },
    );

    const result = await service.execute({});

    expect(result).toBeInstanceOf(Greeting);
    expect(result.recipient.value).toBe('Mundo');
    expect(result.message).toBe('Olá, Mundo!');
  });

  it('propagates an invalid recipient name', async () => {
    const service = new SayHelloService(
      { now: () => new Date('2026-12-19T12:00:00.000Z') },
      { generate: () => 'hello-id' },
    );

    await expect(
      Promise.resolve().then(() => service.execute({ name: '   ' })),
    ).rejects.toThrow();
  });
});
