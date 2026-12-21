import { z } from 'zod';

export const authStartRequestSchema = z.strictObject({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1).max(256),
});

export type AuthStartRequestDto = z.infer<typeof authStartRequestSchema>;
