// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest (test/manifest.test.js checks it).
export const DEFAULT_CONFIG = {
  // Unofficial: Klassroom publishes no documented API, so the address is a
  // setting rather than a constant buried in the code (see src/klassroom.js).
  api_url: 'https://www.klassroom.co',
  email: '',
  password: '',
  // Seconds between two reads of the service. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see src/state.js).
  poll_frequency: 600,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    api_url: String(raw.api_url || DEFAULT_CONFIG.api_url).replace(/\/+$/, ''),
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}
