import { z } from "zod";

/** `GET /api/session` の返事。ログインが確かめられたときだけ返る。 */
export const sessionResponseSchema = z.object({
  status: z.literal("signed-in"),
});

export type SessionResponse = z.infer<typeof sessionResponseSchema>;
