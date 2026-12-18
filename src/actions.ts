import { buttonState } from './model';
import type { ActionConfig, Config, States } from './types';

/** Where a press started or ended: a button, a value (entity) or the background ({}). */
export interface Target {
  button?: number;
  entity?: string;
}

export type Gesture =
  | { type: 'button'; index: number }
  | { type: 'more-info'; entity: string }
  | { type: 'card'; gesture: 'tap' | 'hold' };

export const HOLD_MS = 500;

/** Where a press started and ended -> what to do. Only the background can long-press, and only when the card
 * has a hold_action; a slow press elsewhere is a tap. */
export function gesture(
  config: Config,
  down: Target | null,
  up: Target | null,
  ms: number,
  button: number,
): Gesture | null {
  if (button !== 0 || !down || !up) return null;
  const same =
    down.button !== undefined
      ? up.button === down.button
      : down.entity !== undefined
        ? up.entity === down.entity
        : up.button === undefined && up.entity === undefined;
  if (!same) return null;
  if (down.button !== undefined) return { type: 'button', index: down.button };
  if (down.entity !== undefined) return { type: 'more-info', entity: down.entity };
  const hold = ms >= HOLD_MS && !!config.hold_action && config.hold_action.action !== 'none';
  return { type: 'card', gesture: hold ? 'hold' : 'tap' };
}

/** The detail of a hass-action event for the card or button `target`, or null when there is nothing to do. */
export function resolveAction(
  config: Config,
  target: 'card' | number,
  g: 'tap' | 'hold',
  states: States,
): { config: Record<string, unknown>; action: 'tap' | 'hold' } | null {
  if (target === 'card') {
    const act =
      (config[`${g}_action`] as ActionConfig | undefined) || (g === 'tap' ? { action: 'more-info' } : null);
    if (!act || act.action === 'none') return null;
    return {
      config: { entity: config.entity || config.percent || config.temperatures[0], [`${g}_action`]: act },
      action: g,
    };
  }
  const b = config.buttons[target];
  if (!b || g !== 'tap') return null;
  const st = buttonState(states, b);
  if (st.disabled) return null;
  const act = st.lit && b.active_tap_action ? b.active_tap_action : b.tap_action;
  const out: Record<string, unknown> = { tap_action: act };
  if (b.entity) out.entity = b.entity;
  return { config: out, action: 'tap' };
}
