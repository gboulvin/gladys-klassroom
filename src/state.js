// -----------------------------------------------------------------------------
// Shared state: one device per child, refreshed from the cloud.
//
// `refresh` is the single path every surface uses (poll, manifest action,
// scene action, widget button): it reads the service, publishes the states and
// fires the scene triggers when a counter goes up.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchSummary } from './klassroom.js';

const logger = createLogger({ name: 'klassroom' });

export const DEVICE_TYPE = 'child';
export const FEATURES = { UNREAD: 'unread_messages', SIGNATURES: 'pending_signatures' };
export const TRIGGERS = { NEW_MESSAGE: 'new_message', SIGNATURE_REQUIRED: 'signature_required' };
export const SCENE_TRIGGER_KEYS = Object.values(TRIGGERS);

let summary = { children: [] };
let lastRefresh = -Infinity;

export const getSummary = () => summary;
export const resetState = () => {
  summary = { children: [] };
  lastRefresh = -Infinity;
};

function feature(ids, key, name) {
  return {
    name,
    external_id: ids.feature(key),
    category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
    type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
    // Mandatory on every feature (Gladys stores them NOT NULL).
    min: 0,
    max: 1000,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  };
}

export function buildChildDevice(gladys, child) {
  // The platform id of the child, never the name: it is forever.
  const ids = gladys.externalIds(DEVICE_TYPE, child.id);
  return {
    name: child.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      feature(ids, FEATURES.UNREAD, 'Unread messages'),
      feature(ids, FEATURES.SIGNATURES, 'Pending signatures'),
    ],
  };
}

/** Discovery: logs in and lists the children of the account. */
export async function discoverDevices(gladys, config, fetchImpl) {
  summary = await fetchSummary(config, fetchImpl);
  lastRefresh = Date.now();
  return summary.children.map((child) => buildChildDevice(gladys, child));
}

/**
 * Read the service, publish the states, fire the triggers. The first read
 * after a start only sets the baseline: no event for what was already there.
 */
export async function refresh(gladys, config, fetchImpl) {
  const previous = new Map(summary.children.map((child) => [child.id, child]));
  const hadBaseline = previous.size > 0;
  summary = await fetchSummary(config, fetchImpl);
  lastRefresh = Date.now();
  for (const child of summary.children) {
    const ids = gladys.externalIds(DEVICE_TYPE, child.id);
    await gladys.publishState(ids.feature(FEATURES.UNREAD), child.unread_messages);
    await gladys.publishState(ids.feature(FEATURES.SIGNATURES), child.pending_signatures);
    const before = previous.get(child.id);
    if (!hadBaseline || !before) continue;
    const payload = { device: ids.device, child: child.name };
    if (child.unread_messages > before.unread_messages) {
      await gladys.publishSceneEvent(TRIGGERS.NEW_MESSAGE, {
        ...payload,
        count: child.unread_messages,
        title: child.last_message,
      });
    }
    if (child.pending_signatures > before.pending_signatures) {
      await gladys.publishSceneEvent(TRIGGERS.SIGNATURE_REQUIRED, {
        ...payload,
        count: child.pending_signatures,
      });
    }
  }
  gladys.requestWidgetRefresh('overview');
  logger.debug(`refreshed ${summary.children.length} child(ren)`);
  return summary;
}

// Gladys' poll ticks drift by milliseconds: a read due within half a minute
// runs now.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/** onPoll: every child device polls, one read serves them all. */
export async function pollIfDue(gladys, config, fetchImpl) {
  if (Date.now() - lastRefresh < config.poll_frequency * 1000 - POLL_TOLERANCE_MS) {
    return false;
  }
  await refresh(gladys, config, fetchImpl);
  return true;
}

/** Message shown under the "test connection" button. */
export async function testConnection(config, fetchImpl) {
  try {
    const { children } = await fetchSummary(config, fetchImpl);
    return {
      en: `Connected: ${children.length} child(ren) found.`,
      fr: `Connecté : ${children.length} enfant(s) trouvé(s).`,
      de: `Verbunden: ${children.length} Kind(er) gefunden.`,
      es: `Conectado: ${children.length} niño(s) encontrado(s).`,
    };
  } catch (err) {
    return {
      en: `Connection failed: ${err.message}`,
      fr: `Échec de la connexion : ${err.message}`,
      de: `Verbindung fehlgeschlagen: ${err.message}`,
      es: `Error de conexión: ${err.message}`,
    };
  }
}
