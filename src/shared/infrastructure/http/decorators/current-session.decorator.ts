import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type {
  AuthenticatedRequest,
  AuthenticatedSessionContext,
} from '../dtos/authenticated-request';

export const CurrentSession = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedSessionContext => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.authSession;
  },
);
