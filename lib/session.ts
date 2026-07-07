export const SESSION_COOKIE = "aggrigator_session";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  exp: number;
}
