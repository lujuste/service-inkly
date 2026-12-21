import {
  InvalidSessionError,
  type InvalidSessionField,
} from '../errors/invalid-session.error';

interface CreateSessionProps {
  readonly idHash: string;
  readonly userId: string;
  readonly createdAt: Date;
  readonly expiresAt: Date;
}

export class Session {
  private constructor(
    public readonly idHash: string,
    public readonly userId: string,
    private readonly creationDate: Date,
    private readonly expirationDate: Date,
  ) {}

  static create(props: CreateSessionProps): Session {
    Session.ensureTextIsPresent('idHash', props.idHash);
    Session.ensureTextIsPresent('userId', props.userId);

    if (Number.isNaN(props.createdAt.getTime())) {
      throw new InvalidSessionError('createdAt');
    }

    if (
      Number.isNaN(props.expiresAt.getTime()) ||
      props.expiresAt <= props.createdAt
    ) {
      throw new InvalidSessionError('expiresAt');
    }

    return new Session(
      props.idHash,
      props.userId,
      new Date(props.createdAt.getTime()),
      new Date(props.expiresAt.getTime()),
    );
  }

  get createdAt(): Date {
    return new Date(this.creationDate.getTime());
  }

  get expiresAt(): Date {
    return new Date(this.expirationDate.getTime());
  }

  isExpired(now: Date): boolean {
    return this.expirationDate <= now;
  }

  private static ensureTextIsPresent(
    field: InvalidSessionField,
    value: string,
  ): void {
    if (value.trim().length === 0) {
      throw new InvalidSessionError(field);
    }
  }
}
