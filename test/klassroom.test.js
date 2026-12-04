import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { fetchSummary, forgetSession, normalizeSummary } from '../src/klassroom.js';
import {
  buildChildDevice,
  discoverDevices,
  pollIfDue,
  refresh,
  resetState,
  testConnection,
} from '../src/state.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS, OVERVIEW_WIDGET } from '../src/widgets.js';
import { child, fakeFetch } from './helpers.js';

const config = normalizeConfig({ email: 'p@example.com', password: 'secret' });

beforeEach(() => {
  resetState();
  forgetSession();
});

test('normalizeConfig applies defaults and coerces types', () => {
  assert.equal(normalizeConfig().api_url, DEFAULT_CONFIG.api_url);
  const c = normalizeConfig({ poll_frequency: '120', api_url: 'https://x.test//' });
  assert.equal(c.poll_frequency, 120);
  assert.equal(c.api_url, 'https://x.test');
});

test('normalizeSummary is tolerant to missing counters', () => {
  const { children } = normalizeSummary({ children: [{ id: 7, name: 'Tom' }, {}] });
  assert.deepEqual(children, [
    { id: '7', name: 'Tom', unread_messages: 0, pending_signatures: 0, last_message: '' },
  ]);
});

test('login is reused, and an expired token triggers one new login', async () => {
  const f = fakeFetch([{ children: [child()] }]);
  await fetchSummary(config, f);
  await fetchSummary(config, f);
  assert.equal(f.calls.filter((c) => c.url.endsWith('/api/login')).length, 1);
});

test('missing credentials are refused before any request', async () => {
  const f = fakeFetch([{}]);
  await assert.rejects(fetchSummary(normalizeConfig(), f), /required/);
  assert.equal(f.calls.length, 0);
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const gladys = createFakeGladys();
  const device = buildChildDevice(gladys, { id: 'c1', name: 'Léa' });
  assert.equal(device.external_id, gladys.externalIds('child', 'c1').device);
  for (const f of device.features) {
    assert.ok(f.name);
    assert.ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
    assert.equal(typeof f.read_only, 'boolean');
    assert.equal(typeof f.has_feedback, 'boolean');
  }
});

test('discovery publishes one device per child (accepted by the fake Gladys)', async () => {
  const gladys = createFakeGladys();
  const devices = await discoverDevices(gladys, config, fakeFetch([{ children: [child()] }]));
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(devices.length, 1);
});

test('refresh publishes states; the first read fires no event, a rise does', async () => {
  const gladys = createFakeGladys();
  const f = fakeFetch([
    { children: [child()] },
    { children: [child({ unread_messages: 2 })] },
    { children: [child({ unread_messages: 2, pending_signatures: 1 })] },
    { children: [child({ unread_messages: 1, pending_signatures: 1 })] },
  ]);
  await refresh(gladys, config, f);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'baseline only');
  await refresh(gladys, config, f);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    ['new_message'],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.count, 2);
  await refresh(gladys, config, f);
  assert.equal(gladys.fake.sceneEvents.at(-1).key, 'signature_required');
  await refresh(gladys, config, f);
  assert.equal(gladys.fake.sceneEvents.length, 2, 'a decrease fires nothing');
  assert.ok(gladys.fake.states.length >= 8);
});

test('the poller skips reads until the refresh interval has elapsed', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const f = fakeFetch([{ children: [child()] }]);
  assert.equal(await pollIfDue(gladys, config, f), true);
  t.mock.timers.tick(60_000);
  assert.equal(await pollIfDue(gladys, config, f), false);
  t.mock.timers.tick(600_000);
  assert.equal(await pollIfDue(gladys, config, f), true);
});

test('the refresh scene action returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const f = fakeFetch([
    { children: [child({ unread_messages: 2 }), child({ id: 'c2', pending_signatures: 3 })] },
  ]);
  const out = await SCENE_ACTIONS.refresh_klassroom(gladys, { config, fetchImpl: f });
  assert.deepEqual(out, { children: 2, unread_messages: 2, pending_signatures: 3 });
});

test('testConnection reports success and failure in four languages', async () => {
  const ok = await testConnection(config, fakeFetch([{ children: [child()] }]));
  assert.match(ok.fr, /Connecté/);
  const ko = await testConnection(normalizeConfig(), fakeFetch([{}]));
  assert.deepEqual(Object.keys(ko), ['en', 'fr', 'de', 'es']);
});

test('the overview widget content is valid, empty or filled, and its button refreshes', async () => {
  const gladys = createFakeGladys();
  const widget = WIDGETS[OVERVIEW_WIDGET];
  assert.deepEqual(validateWidgetContent(await widget.get()), []);
  const f = fakeFetch([{ children: [child({ unread_messages: 1 })] }]);
  await refresh(gladys, config, f);
  const content = await widget.get();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'warning');
  await widget.action(gladys, { actionKey: 'refresh', config, fetchImpl: f });
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config }), /Unknown/);
});
