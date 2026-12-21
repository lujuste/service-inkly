import { z } from 'zod';

export const registerRequestSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(256),
});

export type RegisterRequestDto = z.infer<typeof registerRequestSchema>;
