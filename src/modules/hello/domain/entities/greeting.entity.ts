import { RecipientName } from '../value-objects/recipient-name.value-object';

interface CreateGreetingProps {
  readonly id: string;
  readonly recipient: RecipientName;
  readonly createdAt: Date;
}

export class Greeting {
  private constructor(
    public readonly id: string,
    public readonly recipient: RecipientName,
    private readonly creationDate: Date,
  ) {}

  static create(props: CreateGreetingProps): Greeting {
    return new Greeting(
      props.id,
      props.recipient,
      new Date(props.createdAt.getTime()),
    );
  }

  get message(): string {
    return `Olá, ${this.recipient.value}!`;
  }

  get createdAt(): Date {
    return new Date(this.creationDate.getTime());
  }
}
