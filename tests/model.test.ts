import { describe, expect, it } from 'vitest';
import { normalizeConfig } from '../src/config';
import { buildModel, drawStart } from '../src/model';
import type { States } from '../src/types';
import { bc, cfg, full, st, sth } from './helpers';

const NOW = Date.parse('2026-12-02T18:00:00Z');
const M = (s: States, c: Record<string, unknown>, now?: number, since?: number | null) =>
  buildModel(s, normalizeConfig(c), now, since);
const texts = (a: { text: string }[]) => a.map((s) => s.text);
const ago = (min: number) => new Date(NOW - min * 60000).toISOString();
const words = (m: ReturnType<typeof M>) => m.cells.map((c) => c.word);

describe('cells', () => {
  it('one per temperature, top to bottom, molten/solid', () => {
    const m = M(st({ t3: 66.1, t2: 61.0, t1: 52.4, p: 52 }), cfg());
    expect(m.cells.map((c) => [c.entity, c.text, c.word])).toEqual([
      ['sensor.t3', '66.1 °C', 'molten'],
      ['sensor.t2', '61.0 °C', 'molten'],
      ['sensor.t1', '52.4 °C', 'solid'],
    ]);
    expect(m.cap).toEqual({ text: '52%', entity: 'sensor.p' });
    expect(m.fill).toBeNull();
    expect(m.showWords).toBe(true);
  });
  it('one unavailable sensor', () => {
    const m = M(st({ t3: 66.1, t2: 'unavailable', t1: 52.4, p: 52 }), cfg());
    expect([m.cells[1].text, m.cells[1].word, m.cells[1].color]).toEqual(['–', '', '#5f6368']);
    expect(m.cells[0].text).toBe('66.1 °C');
  });
  it('percent only: plain fill, temperatures absent', () => {
    const m = M(st({ p: 60 }), { percent: 'sensor.p' });
    expect(m.cells.length).toBe(0);
    expect(m.fill).toBe(0.6);
    expect(m.cap?.text).toBe('60%');
  });
  it('temperatures only: no cap', () => {
    expect(M(st({ t3: 60 }), { temperatures: ['sensor.t3'] }).cap).toBeNull();
  });
  it('more than 6 cells drops the words', () => {
    const ids = [...Array(7).keys()].map((i) => `sensor.x${i}`);
    expect(M({}, { temperatures: ids }).showWords).toBe(false);
  });
  it('text is dark on light cells, white on dark ones', () => {
    const m = M(st({ t3: 60, t2: 40 }), { temperatures: ['sensor.t3', 'sensor.t2'] });
    expect(m.cells[0].textColor).toBe('#1c1c1e');
    expect(m.cells[1].textColor).toBe('#fff');
  });
});

describe('state, pipes, status, footer', () => {
  it('charging: pipes, power, time left, flow details', () => {
    const m = M(
      sth({ c: 'on', cp: 4800, fl: 62.3, rt: 57.8, fr: 10.4, dp: 0, tl: 10, e: 5.3, l: 110, mins: 14.6 }),
      full,
    );
    expect(m.charging).toBe(true);
    expect(m.drawing).toBe(false);
    expect(m.pipes.flow).toEqual({ text: '62.3 °C', entity: 'sensor.fl' });
    expect(texts(m.status)).toEqual(['⚡ 4.8 kW in', 'shower ready in ~10 min']);
    expect(texts(m.footer.main)).toEqual(['5.3 kWh', '110 L', '15 min of shower']);
    expect(texts(m.footer.sub)).toEqual(['10.4 L/min', 'Δ 4.5 °C']);
  });
  it('drawing: right side, draw power', () => {
    const m = M(sth({ c: 'off', cp: 0, dp: 9.1 }), full);
    expect(m.drawing).toBe(true);
    expect(m.pipes.flow).toBeNull();
    expect(texts(m.status)).toEqual(['🚿 9.1 kW out']);
    expect(m.footer.sub).toEqual([]);
  });
  it('idle: standby loss, else just idle', () => {
    expect(texts(M(sth({ c: 'off', dp: 0, sb: 0.04 }), full).status)).toEqual(['idle', 'losing 40 W']);
    expect(
      texts(M(sth({ c: 'off', dp: 0 }), { percent: 'sensor.p', charging: 'binary_sensor.c' }).status),
    ).toEqual(['idle']);
  });
  it('charging binary unavailable means not charging', () => {
    expect(M(sth({ c: 'unavailable', cp: 4800 }), full).charging).toBe(false);
  });
  it('charging from power when no binary is configured', () => {
    const c = { percent: 'sensor.p', charge_power: 'sensor.cp' };
    expect(M(sth({ cp: 4800 }), c).charging).toBe(true);
    expect(M(sth({ cp: 30 }), c).charging).toBe(false);
  });
  it('kW sensors are normalised', () => {
    expect(M(sth({ c: 'off', dp: 0.03 }), full).drawing).toBe(false);
  });
  it('time left: long and timestamp forms, hidden at 0', () => {
    expect(M(sth({ c: 'on', cp: 4800, tl: 95 }), full).status[1].text).toBe('shower ready in ~1 h 35 min');
    expect(M(sth({ c: 'on', cp: 4800, tl: 0 }), full).status.length).toBe(1);
    const s = sth({ c: 'on', cp: 4800 });
    s['sensor.tl'] = { state: '2026-12-02T18:25:00+00:00', attributes: { device_class: 'timestamp' } };
    expect(M(s, { ...full, time_left_label: undefined }, NOW).status[1].text).toBe('ready in ~25 min');
  });
  it('energy in Wh is converted, other units kept', () => {
    const s = { 'sensor.e': { state: '3500', attributes: { unit_of_measurement: 'Wh' } } };
    expect(M(s, { percent: 'sensor.p', energy: 'sensor.e' }).footer.main[0].text).toBe('3.5 kWh');
  });
  it('info: whole numbers below 10 show without a decimal', () => {
    expect(texts(M(sth({ mins: 8, l: 3.25 }), full).footer.main).slice(1)).toEqual([
      '3.3 L',
      '8 min of shower',
    ]);
  });
});

describe('buttons', () => {
  it('off: plain name, not lit', () => {
    expect(M(st({ ph: 'off' }), bc).buttons[0]).toEqual({
      index: 0,
      name: 'Preheat',
      icon: 'mdi:fire',
      lit: false,
      disabled: false,
    });
  });
  it('lit: active name', () => {
    expect(M(st({ ph: 'on' }), bc).buttons[0].name).toBe('Preheating…');
  });
  it('unavailable entity disables', () => {
    expect(M(st({ ph: 'unavailable' }), bc).buttons[0].disabled).toBe(true);
  });
});

describe('phase words', () => {
  it('drawing overrides the band', () => {
    const m = M(
      st({ t3: 57, t2: 57, t1: 20, p: 50, dw: 9000 }, {}, { dw: ago(1) }),
      cfg({ draw_power: 'sensor.dw' }),
      NOW,
    );
    expect(words(m)).toEqual(['drawing', 'drawing', 'drawing']);
  });
  it('settling for settle_minutes after the draw ends', () => {
    const c = cfg({ draw_power: 'sensor.dw' });
    const s = (min: number) => st({ t3: 57, t2: 57, t1: 40, p: 50, dw: 0 }, {}, { dw: ago(min) });
    expect(words(M(s(5), c, NOW))).toEqual(['settling', 'settling', 'settling']);
    expect(words(M(s(25), c, NOW))).toEqual(['mixed', 'mixed', 'solid']);
    expect(words(M(s(-2), c, NOW))).toEqual(['settling', 'settling', 'settling']);
  });
  it('settle_minutes 0, no draw_power, unavailable or no last_changed give band words', () => {
    const s = st({ t3: 61, t2: 57, t1: 40, p: 50, dw: 0 }, {}, { dw: ago(5) });
    const band = ['molten', 'mixed', 'solid'];
    expect(words(M(s, cfg({ draw_power: 'sensor.dw', settle_minutes: 0 }), NOW))).toEqual(band);
    expect(words(M(s, cfg(), NOW))).toEqual(band);
    const un = st({ t3: 61, t2: 57, t1: 40, p: 50, dw: 'unavailable' }, {}, { dw: ago(5) });
    expect(words(M(un, cfg({ draw_power: 'sensor.dw' }), NOW))).toEqual(band);
    expect(
      words(M(st({ t3: 61, t2: 57, t1: 40, p: 50, dw: 0 }), cfg({ draw_power: 'sensor.dw' }), NOW)),
    ).toEqual(band);
  });
});

describe('charge bar', () => {
  const s = (o: Record<string, unknown>) => st({ t3: 60, t2: 57, t1: 40, p: 64, ...o });
  it('level from percent, clamped, absent without percent or cells', () => {
    expect(M(s({}), cfg()).bar).toEqual({ level: 0.64, entity: 'sensor.p', dir: null, color: '#ff8a50' });
    expect(M(s({ p: 0 }), cfg()).bar?.level).toBe(0);
    expect(M(s({ p: 100 }), cfg()).bar?.level).toBe(1);
    expect(M(s({ p: 130 }), cfg()).bar?.level).toBe(1);
    expect(M(s({ p: -5 }), cfg()).bar?.level).toBe(0);
    expect(M(s({ p: 'unavailable' }), cfg()).bar?.level).toBe(0);
    expect(M(st({ t3: 60, t2: 57, t1: 40 }), cfg({ percent: undefined })).bar).toBeNull();
    expect(M(st({ p: 64 }), { percent: 'sensor.p' }).bar).toBeNull();
  });
  it('stripes up while charging, down while drawing, still when idle', () => {
    expect(M(s({ c: 'on' }), cfg({ charging: 'binary_sensor.c' })).bar?.dir).toBe('up');
    expect(M(s({ dw: 9000 }), cfg({ draw_power: 'sensor.dw' })).bar?.dir).toBe('down');
    expect(
      M(s({ c: 'on', dw: 9000 }), cfg({ charging: 'binary_sensor.c', draw_power: 'sensor.dw' })).bar?.dir,
    ).toBe('up');
    expect(M(s({}), cfg()).bar?.dir).toBeNull();
  });
  it('blue while drawing, orange while charging (wins) or idle', () => {
    expect(M(s({ dw: 9000 }), cfg({ draw_power: 'sensor.dw' })).bar?.color).toBe('#1e88e5');
    expect(M(s({ c: 'on' }), cfg({ charging: 'binary_sensor.c' })).bar?.color).toBe('#ff8a50');
    expect(
      M(s({ c: 'on', dw: 9000 }), cfg({ charging: 'binary_sensor.c', draw_power: 'sensor.dw' })).bar?.color,
    ).toBe('#ff8a50');
  });
});

describe('water temperatures', () => {
  const wc = cfg({ draw_power: 'sensor.dw', hot_temp: 'sensor.ho', cold_temp: 'sensor.co' });
  const ws = (o: Record<string, unknown>) =>
    st({ t3: 57, t2: 57, t1: 40, p: 50, dw: 16, ho: 54.6, co: 10.9, ...o }, { ho: '°C', co: '°C', dw: 'kW' });
  const WM = (o: Record<string, unknown>, since: number | null, c: Record<string, unknown> = wc) =>
    M(ws(o), c, NOW, since);
  it('out and in while drawing, nothing when idle', () => {
    expect(WM({}, NOW - 90000).water).toEqual({
      hot: { text: '54.6 °C', word: 'out', entity: 'sensor.ho', low: false },
      cold: { text: '10.9 °C', word: 'in', entity: 'sensor.co' },
    });
    expect(WM({ dw: 0 }, null).water).toEqual({ hot: null, cold: null });
  });
  it('running out below low_temp, only after 60 s', () => {
    expect(WM({ ho: 42.3 }, NOW - 60000).water.hot?.word).toBe('running out');
    expect(WM({ ho: 42.3 }, NOW - 60000).water.hot?.low).toBe(true);
    expect(WM({ ho: 42.3 }, NOW - 59000).water.hot?.low).toBe(false);
    expect(WM({ ho: 42.3 }, null).water.hot?.word).toBe('out');
    expect(WM({ ho: 45 }, NOW - 90000).water.hot?.low).toBe(false);
    expect(WM({ ho: 47 }, NOW - 90000, { ...wc, low_temp: 50 }).water.hot?.low).toBe(true);
  });
  it('an unavailable or unset probe gives null for that side only', () => {
    const m = WM({ co: 'unavailable' }, NOW - 90000);
    expect(m.water.cold).toBeNull();
    expect(m.water.hot?.text).toBe('54.6 °C');
    expect(WM({}, null, cfg({ draw_power: 'sensor.dw' })).water.hot).toBeNull();
  });
  it('unit from the sensor', () => {
    const s = st({ t3: 135, dw: 16, ho: 130 }, { ho: '°F', dw: 'kW' });
    expect(M(s, { ...wc, low_temp: 113 }, NOW).water.hot?.text).toBe('130.0 °F');
  });
});

describe('draw start', () => {
  it('is remembered and reset between draws', () => {
    expect(drawStart(null, true, 1000, undefined)).toBe(1000);
    expect(drawStart(1000, true, 5000, undefined)).toBe(1000);
    expect(drawStart(1000, false, 6000, undefined)).toBeNull();
    expect(drawStart(null, true, 9000, undefined)).toBe(9000);
  });
  it('a gap in updates longer than 60 s starts the count again', () => {
    expect(drawStart(1000, true, 600000, 5000)).toBe(600000);
    expect(drawStart(1000, true, 65000, 5000)).toBe(1000);
  });
});
