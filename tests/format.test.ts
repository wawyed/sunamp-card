import { describe, expect, it } from 'vitest';
import { duration, energyText, minutes, num, power, temp, watts, withUnit } from '../src/format';
import type { States } from '../src/types';

const e = (state: string, attributes: Record<string, unknown> = {}) => ({ state, attributes });

describe('format', () => {
  it('raw/num treat unavailable as null', () => {
    const s: States = { 'sensor.a': e('unavailable'), 'sensor.b': e('61.04') };
    expect(num(s, 'sensor.a')).toBeNull();
    expect(num(s, 'sensor.b')).toBe(61.04);
    expect(num(s, undefined)).toBeNull();
  });
  it('watts from W or kW, power text', () => {
    const s: States = {
      'sensor.k': e('4.8', { unit_of_measurement: 'kW' }),
      'sensor.w': e('40', { unit_of_measurement: 'W' }),
    };
    expect(watts(s, 'sensor.k')).toBe(4800);
    expect(watts(s, 'sensor.w')).toBe(40);
    expect(power(4800)).toBe('4.8 kW');
    expect(power(40)).toBe('40 W');
    expect(power(999.6)).toBe('1.0 kW');
    expect(temp(61.04)).toBe('61.0 °C');
    expect(temp(140, '°F')).toBe('140.0 °F');
    expect(temp(null)).toBe('–');
  });
  it('duration in minutes from min, h, s or a timestamp', () => {
    const now = Date.parse('2026-12-02T18:00:00Z');
    const s: States = {
      'sensor.m': e('55', { unit_of_measurement: 'min' }),
      'sensor.h': e('1.5', { unit_of_measurement: 'h' }),
      'sensor.s': e('600', { unit_of_measurement: 's' }),
      'sensor.ts': e('2026-12-02T18:25:00+00:00', { device_class: 'timestamp' }),
    };
    expect(duration(s, 'sensor.m', now)).toBe(55);
    expect(duration(s, 'sensor.h', now)).toBe(90);
    expect(duration(s, 'sensor.s', now)).toBe(10);
    expect(duration(s, 'sensor.ts', now)).toBe(25);
  });
  it('energy in Wh is converted, other units kept', () => {
    expect(energyText(3500, 'Wh')).toBe('3.5 kWh');
    expect(energyText(5.366, 'kWh')).toBe('5.4 kWh');
  });
  it('minutes and hours', () => {
    expect(minutes(10)).toBe('10 min');
    expect(minutes(120)).toBe('2 h');
    expect(minutes(95)).toBe('1 h 35 min');
  });
  it('whole numbers below 10 show without a decimal', () => {
    const s: States = { 'sensor.a': e('3', { unit_of_measurement: 'min' }), 'sensor.b': e('3.25') };
    expect(withUnit(s, 'sensor.a')).toBe('3 min');
    expect(withUnit(s, 'sensor.b')).toBe('3.3');
  });
});
