import { describe, expect, it } from 'vitest';
import { gesture, resolveAction } from '../src/actions';
import { normalizeConfig } from '../src/config';
import type { States } from '../src/types';
import { bc, pre, st } from './helpers';

const A = (c: Record<string, unknown>, t: 'card' | number, g: 'tap' | 'hold', s: States) =>
  resolveAction(normalizeConfig(c), t, g, s);
const G = (c: Record<string, unknown>, down: object, up: object, ms: number, btn = 0) =>
  gesture(normalizeConfig(c), down, up, ms, btn);
const tapOf = (a: ReturnType<typeof A>) =>
  a?.config.tap_action as Record<string, unknown> & { confirmation: { text: string } };

describe('button actions', () => {
  it('off → turn on with its confirmation', () => {
    expect(tapOf(A(bc, 0, 'tap', st({ ph: 'off' }))).perform_action).toBe('input_boolean.turn_on');
  });
  it('lit → turn off', () => {
    expect(tapOf(A(bc, 0, 'tap', st({ ph: 'on' }))).confirmation.text).toBe('Stop preheating?');
  });
  it('unavailable entity does nothing', () => {
    expect(A(bc, 0, 'tap', st({ ph: 'unavailable' }))).toBeNull();
  });
  it('no active_tap_action reuses tap_action', () => {
    const c = { percent: 'sensor.p', buttons: [{ ...pre, active_tap_action: undefined }] };
    expect(tapOf(A(c, 0, 'tap', st({ ph: 'on' }))).perform_action).toBe('input_boolean.turn_on');
  });
  it('the button entity is passed with the action', () => {
    expect(A(bc, 0, 'tap', st({ ph: 'off' }))?.config.entity).toBe('input_boolean.ph');
  });
});

describe('card actions', () => {
  it('default tap opens more-info of percent; no default hold', () => {
    expect(A({ percent: 'sensor.p' }, 'card', 'tap', {})).toEqual({
      config: { entity: 'sensor.p', tap_action: { action: 'more-info' } },
      action: 'tap',
    });
    expect(A({ percent: 'sensor.p' }, 'card', 'hold', {})).toBeNull();
  });
  it('without percent, more-info of the first temperature', () => {
    expect(A({ temperatures: ['sensor.t'] }, 'card', 'tap', {})?.config.entity).toBe('sensor.t');
  });
  it('action none does nothing', () => {
    expect(A({ percent: 'sensor.p', tap_action: { action: 'none' } }, 'card', 'tap', {})).toBeNull();
  });
});

describe('gestures', () => {
  it('slow press on a button still taps it; a value opens more-info', () => {
    expect(G(bc, { button: 0 }, { button: 0 }, 900)).toEqual({ type: 'button', index: 0 });
    expect(G(bc, { entity: 'sensor.t1' }, { entity: 'sensor.t1' }, 900)).toEqual({
      type: 'more-info',
      entity: 'sensor.t1',
    });
  });
  it('card hold only from the background, and only when configured', () => {
    const c = { ...bc, hold_action: { action: 'navigate', navigation_path: '/x' } };
    expect(G(c, {}, {}, 600)).toEqual({ type: 'card', gesture: 'hold' });
    expect(G(c, { button: 0 }, { button: 0 }, 600)).toEqual({ type: 'button', index: 0 });
    expect(G(bc, {}, {}, 600)).toEqual({ type: 'card', gesture: 'tap' });
  });
  it('press and release on different targets, or right click, does nothing', () => {
    expect(G(bc, { entity: 'sensor.t1' }, { button: 0 }, 100)).toBeNull();
    expect(G(bc, { button: 0 }, { button: 0 }, 100, 2)).toBeNull();
  });
});
