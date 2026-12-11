import { z } from 'zod';
export const config = z
  .object({ BASE_URL: z.string().url().default('http://127.0.0.1:4173') })
  .parse(process.env);
