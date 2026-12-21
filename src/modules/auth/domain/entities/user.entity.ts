import {
  InvalidUserError,
  type InvalidUserField,
} from '../errors/invalid-user.error';

interface CreateUserProps {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly passwordHash: string;
  readonly createdAt: Date;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class User {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly passwordHash: string,
    private readonly creationDate: Date,
  ) {}

  static create(props: CreateUserProps): User {
    const name = props.name.trim();
    const email = User.normalizeEmail(props.email);

    User.ensureTextIsPresent('id', props.id);
    User.ensureTextIsPresent('name', name);
    User.ensureTextIsPresent('passwordHash', props.passwordHash);

    if (!EMAIL_PATTERN.test(email)) {
      throw new InvalidUserError('email');
    }

    if (Number.isNaN(props.createdAt.getTime())) {
      throw new InvalidUserError('createdAt');
    }

    return new User(
      props.id,
      name,
      email,
      props.passwordHash,
      new Date(props.createdAt.getTime()),
    );
  }

  static normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  get createdAt(): Date {
    return new Date(this.creationDate.getTime());
  }

  private static ensureTextIsPresent(
    field: InvalidUserField,
    value: string,
  ): void {
    if (value.trim().length === 0) {
      throw new InvalidUserError(field);
    }
  }
}
