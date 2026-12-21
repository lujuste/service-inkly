import { InvalidAuthenticatedSessionError } from '../errors/invalid-authenticated-session.error';
import { Session } from './session.entity';
import { User } from './user.entity';

interface CreateAuthenticatedSessionProps {
  readonly id: string;
  readonly user: User;
  readonly session: Session;
}

export class AuthenticatedSession {
  private constructor(
    public readonly id: string,
    public readonly user: User,
    private readonly expirationDate: Date,
  ) {}

  static create(props: CreateAuthenticatedSessionProps): AuthenticatedSession {
    if (props.id.trim().length === 0) {
      throw new InvalidAuthenticatedSessionError('id');
    }

    if (props.session.userId !== props.user.id) {
      throw new InvalidAuthenticatedSessionError('userId');
    }

    return new AuthenticatedSession(
      props.id,
      props.user,
      props.session.expiresAt,
    );
  }

  get expiresAt(): Date {
    return new Date(this.expirationDate.getTime());
  }
}
