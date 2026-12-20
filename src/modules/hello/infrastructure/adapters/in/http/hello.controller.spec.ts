import { HelloController } from './hello.controller';
import { HelloQueryDto } from './dtos/hello-query.dto';

describe('HelloController', () => {
  it('passes the optional query DTO to the use case and wraps its output', async () => {
    const output = {
      id: 'hello-id',
      recipient: 'Lucas',
      message: 'Olá, Lucas!',
      createdAt: new Date('2026-12-19T12:00:00.000Z'),
    };
    const sayHello = {
      execute: jest.fn().mockResolvedValue(output),
    };
    const controller = new HelloController(sayHello);
    const query: HelloQueryDto = { name: 'Lucas' };

    const result = await controller.sayHello(query);

    expect(sayHello.execute).toHaveBeenCalledTimes(1);
    expect(sayHello.execute).toHaveBeenCalledWith({ name: 'Lucas' });
    expect(result).toEqual({
      data: {
        id: 'hello-id',
        recipient: 'Lucas',
        message: 'Olá, Lucas!',
        createdAt: '2026-12-19T12:00:00.000Z',
      },
    });
  });

  it('forwards an omitted name and serializes the use case output', async () => {
    const output = {
      id: 'hello-id',
      recipient: 'Mundo',
      message: 'Olá, Mundo!',
      createdAt: new Date('2026-12-19T12:00:00.000Z'),
    };
    const sayHello = {
      execute: jest.fn().mockResolvedValue(output),
    };
    const controller = new HelloController(sayHello);

    const result = await controller.sayHello({});

    expect(sayHello.execute).toHaveBeenCalledWith({ name: undefined });
    expect(result).toEqual({
      data: {
        id: 'hello-id',
        recipient: 'Mundo',
        message: 'Olá, Mundo!',
        createdAt: '2026-12-19T12:00:00.000Z',
      },
    });
  });
});
