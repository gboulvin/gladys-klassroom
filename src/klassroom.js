// -----------------------------------------------------------------------------
// Klassroom cloud client.
//
// ASSUMPTION: Klassroom documents no public API. The two endpoints below
// (`POST /api/login`, `GET /api/parent/summary`) are a best guess of what the
// parent app talks to and MUST be checked against the real service. They are
// confined to this file on purpose: only `login`, `fetchSummary` and
// `normalizeSummary` need to change if the real shape differs.
// The token lives in memory only; nothing is written to disk or logged.
// -----------------------------------------------------------------------------

export class KlassroomError extends Error {}

const toCount = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

async function request(config, path, { method = 'GET', token, body, fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`${config.api_url}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 401 || response.status === 403) {
    throw new KlassroomError('Klassroom refused the credentials.');
  }
  if (!response.ok) {
    throw new KlassroomError(`Klassroom answered HTTP ${response.status}.`);
  }
  return response.json();
}

export async function login(config, fetchImpl) {
  if (!config.email || !config.password) {
    throw new KlassroomError('Email and password are required.');
  }
  const data = await request(config, '/api/login', {
    method: 'POST',
    body: { email: config.email, password: config.password },
    fetchImpl,
  });
  if (!data?.token) {
    throw new KlassroomError('Klassroom returned no token.');
  }
  return data.token;
}

/**
 * Turn the raw answer into `{ children: [{ id, name, unread_messages,
 * pending_signatures, last_message }] }`. Tolerant: a missing counter is 0.
 */
export function normalizeSummary(raw) {
  const children = (raw?.children ?? [])
    .filter((child) => child?.id !== undefined && child?.id !== null)
    .map((child) => ({
      id: String(child.id),
      name: String(child.name ?? child.first_name ?? child.id),
      unread_messages: toCount(child.unread_messages),
      pending_signatures: toCount(child.pending_signatures),
      last_message: child.last_message?.title ? String(child.last_message.title) : '',
    }));
  return { children };
}

// One login per session: the token is reused until the service refuses it.
let cachedToken = null;

export async function fetchSummary(config, fetchImpl) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    cachedToken ??= await login(config, fetchImpl);
    try {
      return normalizeSummary(
        await request(config, '/api/parent/summary', { token: cachedToken, fetchImpl }),
      );
    } catch (err) {
      // Expired token: log in again once.
      cachedToken = null;
      if (attempt === 1 || !(err instanceof KlassroomError)) throw err;
    }
  }
  throw new KlassroomError('Unreachable');
}

export function forgetSession() {
  cachedToken = null;
}
