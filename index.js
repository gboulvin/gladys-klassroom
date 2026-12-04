// Entry point: wires the SDK to the Klassroom logic (src/). Handlers are
// registered BEFORE connect(). Environment (GLADYS_HOST_API_URL, token...) is
// read by the SDK itself.
import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { discoverDevices, pollIfDue, refresh, testConnection } from './src/state.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS } from './src/widgets.js';

const gladys = new GladysIntegration();
let config = normalizeConfig();

const publishDevices = async () => {
  await gladys.publishDiscoveredDevices(await discoverDevices(gladys, config));
};

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the children');
  await publishDevices();
});

gladys.onPoll(async () => {
  await pollIfDue(gladys, config);
});

gladys.onAction('test_connection', () => testConnection(config));

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(gladys, { fields, config }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, config }));
  gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  try {
    await publishDevices();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Refresh after a configuration change failed', err.message);
    await gladys.setConnectionStatus(false, statusMessage()).catch(() => {});
  }
});

function statusMessage() {
  return {
    en: 'Cannot reach Klassroom: check the email, password and address.',
    fr: "Klassroom est inaccessible : vérifiez l'e-mail, le mot de passe et l'adresse.",
    de: 'Klassroom nicht erreichbar: E-Mail, Passwort und Adresse prüfen.',
    es: 'No se puede acceder a Klassroom: revise correo, contraseña y dirección.',
  };
}

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    if (config.email && config.password) {
      await publishDevices();
      await refresh(gladys, config);
    }
    await gladys.setConnectionStatus(
      config.email !== '',
      config.email ? undefined : statusMessage(),
    );
  } catch (err) {
    // Never log the credentials: only the message.
    logger.error('Post-connection initialization failed', err.message);
    await gladys.setConnectionStatus(false, statusMessage()).catch(() => {});
  }
});

gladys.handleShutdown((signal) => logger.info(`Received ${signal} -> graceful shutdown`));

logger.info('Starting the Klassroom integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
