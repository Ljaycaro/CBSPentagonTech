import type { FastifyReply } from "fastify";

/** An error that carries the HTTP status code it should be returned with. */
export class HttpError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

export const badRequest = (message: string) => new HttpError(400, message);
export const forbidden = (message = "Forbidden") => new HttpError(403, message);
export const notFound = (message: string) => new HttpError(404, message);

/**
 * Sends an error response. `HttpError`s keep their status code;
 * anything else falls back to `fallbackStatus` (400 by default).
 */
export function sendError(reply: FastifyReply, err: unknown, fallbackStatus = 400) {
  if (err instanceof HttpError) {
    return reply.status(err.statusCode).send({ error: err.message });
  }
  const message = err instanceof Error ? err.message : "Unexpected error";
  return reply.status(fallbackStatus).send({ error: message });
}
