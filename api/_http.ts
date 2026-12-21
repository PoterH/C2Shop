// Minimal request/response shapes of the Vercel Node.js runtime used by the API routes.
// Request bodies come from browsers and third parties, so every body field stays optional.
export interface ApiRequest<Body = unknown> {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query: Record<string, string | string[] | undefined>;
  body?: Body;
  socket?: { remoteAddress?: string };
}

export interface ApiResponse {
  setHeader(name: string, value: string | number | readonly string[]): this;
  status(code: number): this;
  json(body: unknown): this;
  end(): this;
}

/** Same as `error.message || error`, without assuming the thrown value is an Error. */
export function errorDetails(error: unknown): unknown {
  if (error && typeof error === 'object' && 'message' in error && error.message) return error.message;
  return error;
}

/** First value of a header or query parameter that may repeat. */
export const firstValue = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
