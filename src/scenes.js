// Scene actions, keyed by the manifest `scene_actions` key. Scene TRIGGERS are
// fired by `refresh` in src/state.js.
import { refresh } from './state.js';

export const SCENE_ACTIONS = {
  async refresh_klassroom(gladys, { config, fetchImpl }) {
    const { children } = await refresh(gladys, config, fetchImpl);
    return {
      children: children.length,
      unread_messages: children.reduce((sum, child) => sum + child.unread_messages, 0),
      pending_signatures: children.reduce((sum, child) => sum + child.pending_signatures, 0),
    };
  },
};
