// Dashboard widget: unread messages and pending signatures per child.
import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getSummary, refresh } from './state.js';

export const OVERVIEW_WIDGET = 'overview';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [OVERVIEW_WIDGET]: {
    async get() {
      const { children } = getSummary();
      const components =
        children.length === 0
          ? [
              {
                type: 'text',
                text: {
                  en: 'No data yet: check the configuration.',
                  fr: 'Pas encore de données : vérifiez la configuration.',
                  de: 'Noch keine Daten: Konfiguration prüfen.',
                  es: 'Aún no hay datos: revise la configuración.',
                },
              },
            ]
          : [
              {
                type: 'status',
                items: children.map((child) => ({
                  label: child.name,
                  icon: 'mail',
                  value: {
                    en: `${child.unread_messages} unread, ${child.pending_signatures} to sign`,
                    fr: `${child.unread_messages} non lu(s), ${child.pending_signatures} à signer`,
                    de: `${child.unread_messages} ungelesen, ${child.pending_signatures} zu unterschreiben`,
                    es: `${child.unread_messages} sin leer, ${child.pending_signatures} por firmar`,
                  },
                  color:
                    child.unread_messages + child.pending_signatures > 0
                      ? WIDGET_COLORS.WARNING
                      : WIDGET_COLORS.SUCCESS,
                })),
              },
            ];
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH, params: {} },
      });
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config, fetchImpl }) {
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await refresh(gladys, config, fetchImpl);
      return { en: 'Refreshed.', fr: 'Rafraîchi.', de: 'Aktualisiert.', es: 'Actualizado.' };
    },
  },
};
