import { describe, expect, it } from 'vitest';
import { normalizeConfig } from '../src/config';

const V = normalizeConfig;

describe('config', () => {
  it('needs percent or temperatures', () => {
    expect(() => V({ type: 'custom:sunamp-card' })).toThrow(/percent or at least one temperature/);
    expect(V({ percent: 'sensor.p' }).melt_point).toBe(58);
    expect(V({ temperatures: ['sensor.t'] }).active_threshold).toBe(50);
  });
  it('rejects bad shapes', () => {
    expect(() => V({ percent: 'sensor.p', temperatures: 'sensor.t' })).toThrow(/temperatures must be a list/);
    expect(() => V({ percent: 'sensor.p', melt_point: 'hot' })).toThrow(/melt_point must be a number/);
    expect(() => V({ percent: 'sensor.p', buttons: [{ name: 'x' }] })).toThrow(/button 1 needs a tap_action/);
    expect(() => V({ percent: 'sensor.p', info: [{ label: 'x' }] })).toThrow(/info 1 needs an entity/);
    expect(() => V(null)).toThrow(/^sunamp-card: config is missing$/);
  });
  it('undefined or null options fall back to defaults', () => {
    expect(V({ percent: 'sensor.p', melt_point: undefined }).melt_point).toBe(58);
    expect(V({ percent: 'sensor.p', active_threshold: null }).active_threshold).toBe(50);
  });
  it('settle_minutes default and checks', () => {
    expect(V({ percent: 'sensor.p' }).settle_minutes).toBe(20);
    expect(() => V({ percent: 'sensor.p', settle_minutes: 'x' })).toThrow(/settle_minutes must be a number/);
    expect(() => V({ percent: 'sensor.p', settle_minutes: -1 })).toThrow(/settle_minutes must be a number/);
  });
  it('low_temp default and check', () => {
    expect(V({ percent: 'sensor.p' }).low_temp).toBe(45);
    expect(() => V({ percent: 'sensor.p', low_temp: 'x' })).toThrow(/low_temp must be a number/);
  });
  it('lists default to empty', () => {
    const c = V({ percent: 'sensor.p' });
    expect([c.temperatures, c.info, c.buttons]).toEqual([[], [], []]);
  });
});
