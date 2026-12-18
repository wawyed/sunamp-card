// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { SunampCard } from '../src/card';
import type { Hass } from '../src/types';
import { bc, cfg, st } from './helpers';

const T0 = Date.parse('2026-12-02T18:00:00Z');

beforeAll(async () => {
  await import('../src/index');
});
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

async function card(config: Record<string, unknown>, hass?: Hass) {
  const el = document.createElement('sunamp-card') as SunampCard;
  document.body.append(el);
  el.setConfig(config);
  if (hass) el.hass = hass;
  await el.updateComplete;
  return el;
}
const root = (el: SunampCard) => el.shadowRoot as ShadowRoot;
const fire = (target: Element, type: string, button = 0) =>
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, button }));
function press(target: Element) {
  fire(target, 'pointerdown');
  fire(target, 'pointerup');
}
function listen(el: SunampCard, type: string) {
  const got: CustomEvent[] = [];
  el.addEventListener(type, (e) => got.push(e as CustomEvent));
  return got;
}

describe('card element', () => {
  it('draws once it has config and hass', async () => {
    const el = await card(cfg(), { states: st({ p: 50, t3: 60, t2: 57, t1: 40 }) });
    expect(root(el).querySelector('svg')).not.toBeNull();
    expect(root(el).querySelector('[data-part="cap"]')?.textContent).toBe('50%');
  });

  it('redraws only when the drawing would change', async () => {
    const el = await card(cfg(), { states: st({ p: 50, t3: 60, t2: 57, t1: 40 }) });
    const spy = vi.spyOn(el, 'render');
    el.hass = {
      states: { ...st({ p: 50, t3: 60, t2: 57, t1: 40 }), 'sensor.other': { state: '1', attributes: {} } },
    };
    await el.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    el.hass = { states: st({ p: 51, t3: 60, t2: 57, t1: 40 }) };
    await el.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('running out after 60 s of a draw seen in steady updates, not after a gap', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const c = cfg({ draw_power: 'sensor.dw', hot_temp: 'sensor.ho' });
    const s = { states: st({ p: 10, t3: 40, t2: 30, t1: 20, dw: 9000, ho: 42 }, { ho: '°C' }) };
    vi.setSystemTime(T0);
    const el = await card(c, s);
    for (let t = 10000; t <= 70000; t += 10000) {
      vi.setSystemTime(T0 + t);
      el.hass = { states: { ...s.states } };
      await el.updateComplete;
    }
    expect(root(el).querySelector('svg')?.textContent).toContain('running out');

    vi.setSystemTime(T0);
    const gap = await card(c, s);
    vi.setSystemTime(T0 + 61000);
    gap.hass = { states: { ...s.states } };
    await gap.updateComplete;
    expect(root(gap).querySelector('svg')?.textContent).not.toContain('running out');
  });

  it('a tap on a cell opens that sensor', async () => {
    const el = await card(cfg(), { states: st({ p: 50, t3: 60, t2: 57, t1: 40 }) });
    const got = listen(el, 'hass-more-info');
    press(root(el).querySelector('text[data-entity="sensor.t2"]') as Element);
    expect(got.map((e) => e.detail)).toEqual([{ entityId: 'sensor.t2' }]);
  });

  it('a tap on a lit button runs its active action', async () => {
    const el = await card(bc, { states: st({ p: 50, ph: 'on' }) });
    const got = listen(el, 'hass-action');
    press(root(el).querySelector('[data-button="0"] span') as Element);
    expect(got[0].detail.config.tap_action.perform_action).toBe('input_boolean.turn_off');
  });

  it('a long press on the background with no hold_action is a tap', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(T0);
    const el = await card({ percent: 'sensor.p' }, { states: st({ p: 50 }) });
    const got = listen(el, 'hass-action');
    const bg = root(el).querySelector('ha-card') as Element;
    fire(bg, 'pointerdown');
    vi.setSystemTime(T0 + 900);
    fire(bg, 'pointerup');
    expect(got.map((e) => e.detail)).toEqual([
      { config: { entity: 'sensor.p', tap_action: { action: 'more-info' } }, action: 'tap' },
    ]);
  });

  it('a right click does nothing', async () => {
    const el = await card(cfg(), { states: st({ p: 50, t3: 60, t2: 57, t1: 40 }) });
    const got = listen(el, 'hass-more-info');
    const t = root(el).querySelector('text[data-entity="sensor.t2"]') as Element;
    fire(t, 'pointerdown', 2);
    fire(t, 'pointerup', 2);
    expect(got).toEqual([]);
  });

  it('a hass update in the middle of a press still taps (Review Focus 2)', async () => {
    const el = await card(bc, { states: st({ p: 50, ph: 'off' }) });
    const got = listen(el, 'hass-action');
    fire(root(el).querySelector('[data-button="0"] span') as Element, 'pointerdown');
    el.hass = { states: st({ p: 51, ph: 'off' }) };
    await el.updateComplete;
    fire(root(el).querySelector('[data-button="0"] span') as Element, 'pointerup');
    expect(got.length).toBe(1);
  });

  it('hass before config draws once config arrives; a bad config throws, later updates do not (Review Focus 3)', async () => {
    const el = document.createElement('sunamp-card') as SunampCard;
    document.body.append(el);
    el.hass = { states: st({ p: 50 }) };
    await el.updateComplete;
    el.setConfig({ percent: 'sensor.p' });
    await el.updateComplete;
    expect(root(el).querySelector('[data-part="fill"]')).not.toBeNull();

    const bad = document.createElement('sunamp-card') as SunampCard;
    document.body.append(bad);
    expect(() => bad.setConfig({ type: 'custom:sunamp-card' })).toThrow(
      /percent or at least one temperature/,
    );
    expect(() => (bad.hass = { states: st({ p: 50 }) })).not.toThrow();
    await bad.updateComplete;
  });

  it('size and grid options', async () => {
    const el = await card(cfg());
    expect(el.getCardSize()).toBe(6);
    expect(el.getGridOptions()).toEqual({ columns: 6, min_columns: 4, rows: 'auto' });
  });
});

describe('card picker', () => {
  const Card = () => customElements.get('sunamp-card') as unknown as typeof SunampCard;
  it('stub config: a % sunamp sensor, else a temperature one, else a placeholder', () => {
    const e = (unit?: string, dc?: string) => ({
      state: '1',
      attributes: { ...(unit ? { unit_of_measurement: unit } : {}), ...(dc ? { device_class: dc } : {}) },
    });
    expect(
      Card().getStubConfig({
        states: { 'sensor.sunamp_pct': e('%'), 'sensor.sunamp_t': e('°C', 'temperature') },
      }),
    ).toEqual({
      percent: 'sensor.sunamp_pct',
    });
    expect(Card().getStubConfig({ states: { 'sensor.sunamp_t': e('°C', 'temperature') } })).toEqual({
      temperatures: ['sensor.sunamp_t'],
    });
    expect(Card().getStubConfig({ states: {} })).toEqual({ percent: 'sensor.sunamp_percent' });
  });
  it('is listed once, and loading the file twice does not throw (Review Focus 1)', async () => {
    vi.resetModules();
    await expect(import('../src/index')).resolves.toBeDefined();
    const cards = (window as unknown as { customCards: { type: string; name: string }[] }).customCards;
    expect(cards.filter((c) => c.type === 'sunamp-card')).toEqual([
      expect.objectContaining({ type: 'sunamp-card', name: 'Sunamp Card', preview: true }),
    ]);
  });
});
