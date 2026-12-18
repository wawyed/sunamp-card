import { color, phaseWord, textOn, UNAVAILABLE } from './colour';
import { attrs, DASH, duration, energyText, infoText, minutes, num, power, raw, temp, watts } from './format';
import type { ButtonConfig, Cell, Config, Model, Span, States, WaterReading } from './types';

/** How long a draw must have been seen before the outlet may read "running out" (the pipe starts cool). */
export const WARM_UP_MS = 60000;

const unitOf = (states: States, id: string | undefined) =>
  attrs(states, id).unit_of_measurement as string | undefined;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 'drawing' while draw power is above the threshold; 'settling' for settle_minutes after it last changed to
 * at or below it (the sensors then read the cooled water, not the material); else null. */
function drawState(states: States, c: Config, nowMs: number): 'drawing' | 'settling' | null {
  const dw = watts(states, c.draw_power);
  if (dw === null) return null;
  if (dw > c.active_threshold) return 'drawing';
  if (!(c.settle_minutes > 0)) return null;
  const changed = Date.parse((c.draw_power && states[c.draw_power]?.last_changed) || '');
  if (!Number.isFinite(changed)) return null;
  return nowMs - changed < c.settle_minutes * 60000 ? 'settling' : null;
}

/** When the card first saw the current draw (ms), or null. draw_power changes value during a draw, so its
 * last_changed can't tell. The count starts again after a page reload, and after a gap in updates (screen
 * asleep, view hidden) long enough for one draw to have ended and another begun. */
export function drawStart(
  previous: number | null,
  drawing: boolean,
  nowMs: number,
  lastMs: number | undefined,
): number | null {
  if (!drawing) return null;
  return previous && !(nowMs - (lastMs as number) > WARM_UP_MS) ? previous : nowMs;
}

/** lit: the button's entity is in any state but off; disabled: its entity is configured but unavailable. */
export function buttonState(states: States, b: ButtonConfig): { lit: boolean; disabled: boolean } {
  if (!b.entity) return { lit: false, disabled: false };
  const v = raw(states, b.entity);
  return { lit: v !== null && v !== 'off', disabled: v === null };
}

export function buildModel(states: States, c: Config, nowMs?: number, drawSince?: number | null): Model {
  const now = nowMs === undefined ? Date.now() : nowMs;
  const pct = num(states, c.percent);
  const cap = c.percent ? { text: pct === null ? DASH : `${Math.round(pct)}%`, entity: c.percent } : null;
  const ds = drawState(states, c, now);
  const cells: Cell[] = c.temperatures.map((id) => {
    const t = num(states, id);
    if (t === null) return { entity: id, text: DASH, word: '', color: UNAVAILABLE, textColor: '#fff' };
    const col = color(t, c.melt_point);
    return {
      entity: id,
      text: temp(t, unitOf(states, id)),
      word: ds || phaseWord(t, c.melt_point),
      color: col,
      textColor: textOn(col),
    };
  });
  const fill = cells.length ? null : pct === null ? 0 : clamp01(pct / 100);

  // A configured charging binary wins (unavailable = not charging); otherwise charge power decides.
  const cw = watts(states, c.charge_power),
    dw = watts(states, c.draw_power);
  const charging = c.charging ? raw(states, c.charging) === 'on' : cw !== null && cw > c.active_threshold;
  const drawing = dw !== null && dw > c.active_threshold;

  const pipe = (id: string | undefined): Span | null =>
    charging && id ? { text: temp(num(states, id), unitOf(states, id)), entity: id } : null;
  const pipes = { flow: pipe(c.flow_temp), ret: pipe(c.return_temp) };

  // Water out and in: only while drawing (idle pipes drift and mean nothing). "Running out" waits until the
  // draw is WARM_UP_MS old, because the pipe starts cool.
  const water = (id: string | undefined, word: string): WaterReading | null => {
    const t = drawing ? num(states, id) : null;
    return t === null ? null : { text: temp(t, unitOf(states, id)), word, entity: id as string };
  };
  const hot = water(c.hot_temp, 'out');
  if (hot) {
    const warm = typeof drawSince === 'number' && Number.isFinite(drawSince) && now - drawSince >= WARM_UP_MS;
    hot.low = warm && (num(states, c.hot_temp) as number) < c.low_temp;
    if (hot.low) hot.word = 'running out';
  }

  const status: Span[] = [];
  if (charging) {
    if (cw !== null) status.push({ text: `⚡ ${power(cw)} in`, entity: c.charge_power as string });
    else status.push({ text: '⚡ charging', entity: c.charging || null });
    const mins = c.time_left ? duration(states, c.time_left, now) : null;
    if (mins !== null && mins > 0) {
      status.push({
        text: `${c.time_left_label || 'ready in'} ~${minutes(mins)}`,
        entity: c.time_left as string,
      });
    }
  }
  if (drawing) status.push({ text: `🚿 ${power(dw)} out`, entity: c.draw_power as string });
  if (!charging && !drawing) {
    status.push({ text: 'idle', entity: null });
    const sw = watts(states, c.standby_power);
    if (sw !== null)
      status.push({ text: `losing ${power(Math.abs(sw))}`, entity: c.standby_power as string });
  }

  const main: Span[] = [];
  if (c.energy) {
    const e = num(states, c.energy);
    main.push({ text: e === null ? DASH : energyText(e, unitOf(states, c.energy)), entity: c.energy });
  }
  for (const i of c.info) main.push({ text: infoText(states, i), entity: i.entity });
  const sub: Span[] = [];
  if (charging) {
    if (c.flow_rate) {
      const r = num(states, c.flow_rate),
        u = unitOf(states, c.flow_rate);
      sub.push({ text: r === null ? DASH : `${r.toFixed(1)}${u ? ` ${u}` : ''}`, entity: c.flow_rate });
    }
    const f = num(states, c.flow_temp),
      r = num(states, c.return_temp);
    if (f !== null && r !== null) {
      sub.push({ text: `Δ ${(f - r).toFixed(1)} ${unitOf(states, c.flow_temp) || '°C'}`, entity: null });
    }
  }

  const buttons = c.buttons.map((b, index) => {
    const st = buttonState(states, b);
    return {
      index,
      name: st.lit && b.active_name ? b.active_name : b.name || '',
      icon: b.icon || 'mdi:gesture-tap-button',
      ...st,
    };
  });

  // Charge bar beside the cells: only with cells and a percent. Stripes move up while charging (wins), down
  // while drawing; the fill turns blue while drawing (its length still shows the charge).
  const bar =
    cells.length && c.percent
      ? {
          level: pct === null ? 0 : clamp01(pct / 100),
          entity: c.percent,
          dir: charging ? ('up' as const) : drawing ? ('down' as const) : null,
          color: !charging && drawing ? '#1e88e5' : '#ff8a50',
        }
      : null;

  return {
    cap,
    cells,
    bar,
    fill,
    showWords: cells.length <= 6,
    charging,
    drawing,
    pipes,
    water: { hot, cold: water(c.cold_temp, 'in') },
    status,
    footer: { main, sub },
    buttons,
  };
}
