export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiRequestOptions = RequestInit & {
  token?: string | null;
  next?: { revalidate?: number | false; tags?: string[] };
};

/**
 * Server-side JSON client for the Hedwig backend.
 * Expects `{ data, meta }` success and `{ error: { code, message, fields } }`
 * error envelopes. Keeps credentials server-only.
 */
export async function apiRequest<T>(
  baseUrl: string,
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { token, next, headers, ...init } = options;
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(next ? { next } : { cache: "no-store" }),
  } as RequestInit);

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      body?.error?.code ?? "INTERNAL_ERROR",
      body?.error?.message ?? "خطای غیرمنتظره رخ داد.",
      response.status,
      body?.error?.fields,
    );
  }

  if (response.status === 204) return undefined as T;

  const body = await response.json();
  return (body?.data ?? body) as T;
}
