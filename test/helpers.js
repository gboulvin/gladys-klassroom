// A fake `fetch` standing in for the Klassroom cloud: tests never touch the network.
export function fakeFetch(summaries) {
  const calls = [];
  let i = 0;
  const impl = async (url, options = {}) => {
    calls.push({ url, options });
    if (url.endsWith('/api/login')) {
      return { ok: true, status: 200, json: async () => ({ token: 'tok' }) };
    }
    const body = summaries[Math.min(i, summaries.length - 1)];
    i += 1;
    return { ok: true, status: 200, json: async () => body };
  };
  impl.calls = calls;
  return impl;
}

export const child = (over = {}) => ({
  id: 'c1',
  name: 'Léa',
  unread_messages: 0,
  pending_signatures: 0,
  ...over,
});
