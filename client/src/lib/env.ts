import { z } from "zod";

/**
 * Typed, validated client environment.
 *
 * Only `NEXT_PUBLIC_*` variables reach the browser bundle. They are inlined
 * at build time, so changing them requires a rebuild (not just a restart).
 */
const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!parsed.success) {
  throw new Error(`Invalid environment variables: ${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
