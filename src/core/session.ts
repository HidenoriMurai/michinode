import { z } from "zod";

/** `GET /api/session` の返事。ログインが確かめられたときだけ返る。 */
export const sessionResponseSchema = z.object({
  status: z.literal("signed-in"),
});

export type SessionResponse = z.infer<typeof sessionResponseSchema>;

/** `POST /api/login` で送る内容 */
export const loginRequestSchema = z.object({
  key: z.string().min(1).max(200),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
