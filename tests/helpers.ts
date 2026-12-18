// Compact states and configs for unit tests: { key: value } -> sensor.<key>, binary_sensor.c, input_boolean.ph.
import type { States } from '../src/types';

export function st(
  o: Record<string, unknown>,
  units: Record<string, string> = {},
  changed: Record<string, string> = {},
): States {
  const out: States = {};
  for (const [k, v] of Object.entries(o)) {
    const id = k === 'c' ? 'binary_sensor.c' : k === 'ph' ? 'input_boolean.ph' : `sensor.${k}`;
    out[id] = {
      entity_id: id,
      state: String(v),
      attributes: units[k] ? { unit_of_measurement: units[k] } : {},
    };
    if (changed[k]) out[id].last_changed = changed[k];
  }
  return out;
}

export const cfg = (o: Record<string, unknown> = {}) => ({
  percent: 'sensor.p',
  temperatures: ['sensor.t3', 'sensor.t2', 'sensor.t1'],
  ...o,
});

export const full = {
  percent: 'sensor.p',
  energy: 'sensor.e',
  temperatures: ['sensor.t3', 'sensor.t2', 'sensor.t1'],
  charging: 'binary_sensor.c',
  charge_power: 'sensor.cp',
  flow_temp: 'sensor.fl',
  return_temp: 'sensor.rt',
  flow_rate: 'sensor.fr',
  draw_power: 'sensor.dp',
  standby_power: 'sensor.sb',
  time_left: 'sensor.tl',
  time_left_label: 'shower ready in',
  info: [{ entity: 'sensor.l' }, { entity: 'sensor.mins', label: 'of shower' }],
};

const HU = {
  cp: 'W',
  dp: 'kW',
  sb: 'kW',
  fl: '°C',
  rt: '°C',
  fr: 'L/min',
  e: 'kWh',
  l: 'L',
  mins: 'min',
  tl: 'min',
};
export const sth = (o: Record<string, unknown>) => st(o, HU);

export const pre = {
  name: 'Preheat',
  icon: 'mdi:fire',
  entity: 'input_boolean.ph',
  active_name: 'Preheating…',
  tap_action: {
    action: 'perform-action',
    perform_action: 'input_boolean.turn_on',
    confirmation: { text: 'Fill the Sunamp to full now?' },
  },
  active_tap_action: {
    action: 'perform-action',
    perform_action: 'input_boolean.turn_off',
    confirmation: { text: 'Stop preheating?' },
  },
};
export const bc = { percent: 'sensor.p', buttons: [pre] };
