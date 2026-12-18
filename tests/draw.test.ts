// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { cfg, bc, full, st, sth } from './helpers';
import { draw } from './render';

const NOW = Date.parse('2026-12-02T18:00:00Z');
const H = (s: Parameters<typeof draw>[1], c: Record<string, unknown>, now?: number, since?: number | null) =>
  draw(c, s, now, since).html;

describe('drawing', () => {
  it('canvas', () => {
    expect(
      draw(cfg(), st({ p: 50 }))
        .q('svg')
        ?.getAttribute('viewBox'),
    ).toBe('0 0 260 252');
  });
  it('charging animates left pipes only and shows their temperatures', () => {
    const { q } = draw(full, sth({ c: 'on', cp: 4800, fl: 62.3, rt: 57.8, dp: 0 }));
    expect(q('[data-pipe="flow"]')?.getAttribute('class')).toBe('flow');
    expect(q('[data-pipe="hot"]')?.getAttribute('opacity')).toBe('.2');
    expect(q('text[data-entity="sensor.fl"]')?.textContent).toBe('62.3 °C');
  });
  it('idle has no pipe temperatures and no animation', () => {
    const { q } = draw(full, sth({ c: 'off', dp: 0 }));
    expect(q('.flow')).toBeNull();
    expect(q('[data-entity="sensor.fl"]')).toBeNull();
  });
  it('every cell is tappable to its sensor', () => {
    const { q } = draw(full, sth({ t3: 66, t2: 61, t1: 52 }));
    for (const id of ['sensor.t3', 'sensor.t2', 'sensor.t1'])
      expect(q(`[data-entity="${id}"]`), id).not.toBeNull();
  });
  it('state text is escaped', () => {
    const s = sth({ c: 'off' });
    s['sensor.l'] = { state: '<script>x</script>', attributes: {} };
    const { q } = draw(full, s);
    expect(q('script')).toBeNull();
    expect(q('.main')?.textContent).toContain('<script>x</script>');
  });
  it('buttons render lit and disabled states', () => {
    const on = draw(bc, st({ ph: 'on' }));
    expect(on.q('[data-button="0"]')?.getAttribute('class')).toBe('btn on');
    expect(on.q('[data-button="0"]')?.textContent).toContain('Preheating…');
    expect(
      draw(bc, st({ ph: 'unavailable' }))
        .q('[data-button="0"]')
        ?.getAttribute('class'),
    ).toBe('btn disabled');
  });
  it('percent only draws a plain fill with the % inside', () => {
    const { q, html } = draw({ percent: 'sensor.p' }, st({ p: 60 }));
    expect(q('[data-part="fill"]')).not.toBeNull();
    expect(q('[data-part="cap"]')).toBeNull();
    expect(html).toMatch(/>60%</);
  });
  it('percent-only text colour follows the fill under it', () => {
    expect(H(st({ p: 90 }), { percent: 'sensor.p' })).toMatch(/fill="#1c1c1e"[^>]*>90%/);
    expect(H(st({ p: 20 }), { percent: 'sensor.p' })).toMatch(/fill="var\(--primary-text-color\)"[^>]*>20%/);
  });
  it('status line and pipe labels readable in light theme', () => {
    expect(H(sth({ c: 'on', cp: 4800, fl: 62.3, rt: 57.8 }), full)).not.toMatch(/#ffcc80|#90caf9|#ef9a9a/);
  });
  it('title is shown when set', () => {
    expect(draw({ ...cfg(), title: 'Store' }, st({ p: 1 })).q('.title')?.textContent).toBe('Store');
    expect(draw(cfg(), st({ p: 1 })).q('.title')).toBeNull();
  });
});

describe('charge bar', () => {
  it('is drawn, tappable, animated by state', () => {
    const idle = draw(cfg(), st({ t3: 60, t2: 57, t1: 40, p: 64 }));
    expect(idle.q('[data-part="bar"]')?.getAttribute('data-entity')).toBe('sensor.p');
    expect(idle.q('.bar-up, .bar-down')).toBeNull();
    expect(
      draw(cfg({ charging: 'binary_sensor.c' }), st({ t3: 60, t2: 57, t1: 40, p: 64, c: 'on' })).q('.bar-up'),
    ).not.toBeNull();
    expect(
      draw(cfg({ draw_power: 'sensor.dw' }), st({ t3: 60, t2: 57, t1: 40, p: 64, dw: 9000 })).q('.bar-down'),
    ).not.toBeNull();
    expect(draw({ percent: 'sensor.p' }, st({ p: 64 })).q('[data-part="bar"]')).toBeNull();
  });
  it('is blue while drawing', () => {
    expect(H(st({ t3: 60, t2: 57, t1: 40, p: 64, dw: 9000 }), cfg({ draw_power: 'sensor.dw' }))).toMatch(
      /data-part="bar"[\s\S]*fill="#1e88e5"/,
    );
  });
});

describe('water temperatures', () => {
  const wc = cfg({ draw_power: 'sensor.dw', hot_temp: 'sensor.ho', cold_temp: 'sensor.co' });
  const ws = (o: Record<string, unknown>) =>
    st({ t3: 57, t2: 57, t1: 40, p: 50, dw: 16, ho: 54.6, co: 10.9, ...o }, { ho: '°C', co: '°C', dw: 'kW' });
  const W = (o: Record<string, unknown>, since: number | null, c: Record<string, unknown> = wc) =>
    H(ws(o), c, NOW, since);
  it('draws readings, falls back to hot/cold, red when low', () => {
    const h = W({}, NOW - 90000);
    expect(h).toMatch(/data-entity="sensor\.ho"[^>]*>54\.6 °C/);
    expect(h).toMatch(/>out</);
    expect(h).toMatch(/data-entity="sensor\.co"[^>]*>10\.9 °C/);
    expect(h).not.toMatch(/>hot<|>cold</);
    expect(W({ ho: 42.3 }, NOW - 90000)).toMatch(/fill="#e53935"[^>]*>running out</);
    expect(W({ co: 'unavailable' }, NOW)).toMatch(/>cold</);
    expect(W({}, NOW, cfg({ draw_power: 'sensor.dw' }))).toMatch(/>hot<[\s\S]*>cold</);
    expect(W({ dw: 0 }, null)).not.toMatch(/>out<|>in<|>54\.6 °C/);
  });
});
