// The preview's scenarios with generic entity ids, at a fixed time so tests are repeatable.
import type { HassEntity, States } from '../src/types';

export const NOW = Date.parse('2026-12-02T18:00:00Z');

const s = (state: unknown, unit?: string, extra: Partial<HassEntity> = {}): HassEntity => ({
  state: String(state),
  attributes: unit ? { unit_of_measurement: unit } : {},
  ...extra,
});

export const ID = {
  percent: 'sensor.sunamp_charge_percent',
  energy: 'sensor.sunamp_energy',
  top: 'sensor.sunamp_temperature_top',
  middle: 'sensor.sunamp_temperature_middle',
  bottom: 'sensor.sunamp_temperature_bottom',
  charging: 'binary_sensor.sunamp_charging',
  chargePower: 'sensor.sunamp_charge_power',
  flow: 'sensor.heat_pump_flow_temperature',
  ret: 'sensor.heat_pump_return_temperature',
  flowRate: 'sensor.heat_pump_flow_rate',
  draw: 'sensor.sunamp_draw_power',
  loss: 'sensor.sunamp_standby_loss',
  readyIn: 'sensor.sunamp_ready_in',
  left: 'sensor.sunamp_hot_water_left',
  minutesLeft: 'sensor.sunamp_hot_water_minutes_left',
  preheat: 'input_boolean.sunamp_preheat',
  hot: 'sensor.hot_water_outlet_temperature',
  cold: 'sensor.cold_water_inlet_temperature',
};

interface Values {
  p?: unknown;
  e?: unknown;
  t3?: unknown;
  t2?: unknown;
  t1?: unknown;
  c?: string;
  cp?: number;
  fl?: number;
  rt?: number;
  fr?: number;
  dp?: number;
  dago?: number;
  sb?: number;
  tl?: number;
  l?: unknown;
  m?: unknown;
  ph?: string;
  ho?: unknown;
  co?: unknown;
}

export function states(o: Values): States {
  return {
    [ID.percent]: s(o.p, '%'),
    [ID.energy]: s(o.e, 'kWh'),
    [ID.top]: s(o.t3, '°C'),
    [ID.middle]: s(o.t2, '°C'),
    [ID.bottom]: s(o.t1, '°C'),
    [ID.charging]: s(o.c || 'off'),
    [ID.chargePower]: s(o.cp || 0, 'W'),
    [ID.flow]: s(o.fl || 30, '°C'),
    [ID.ret]: s(o.rt || 28, '°C'),
    [ID.flowRate]: s(o.fr || 0, 'L/min'),
    [ID.draw]: s(o.dp || 0, 'kW', { last_changed: new Date(NOW - (o.dago ?? 60) * 60000).toISOString() }),
    [ID.loss]: s(o.sb || 0.04, 'kW'),
    [ID.readyIn]: s(o.tl || 0, 'min'),
    [ID.left]: s(o.l, 'L'),
    [ID.minutesLeft]: s(o.m, 'min'),
    [ID.preheat]: s(o.ph || 'off'),
    [ID.hot]: s(o.ho ?? 38.1, '°C'),
    [ID.cold]: s(o.co ?? 27.5, '°C'),
  };
}

const preheat = {
  name: 'Preheat',
  icon: 'mdi:fire',
  entity: ID.preheat,
  active_name: 'Preheating…',
  tap_action: {
    action: 'perform-action',
    perform_action: 'input_boolean.turn_on',
    target: { entity_id: ID.preheat },
    confirmation: { text: 'Fill the Sunamp to full now?' },
  },
  active_tap_action: {
    action: 'perform-action',
    perform_action: 'input_boolean.turn_off',
    target: { entity_id: ID.preheat },
    confirmation: { text: 'Stop preheating?' },
  },
};

export const fullConfig = {
  type: 'custom:sunamp-card',
  percent: ID.percent,
  energy: ID.energy,
  temperatures: [ID.top, ID.middle, ID.bottom],
  charging: ID.charging,
  charge_power: ID.chargePower,
  flow_temp: ID.flow,
  return_temp: ID.ret,
  flow_rate: ID.flowRate,
  draw_power: ID.draw,
  standby_power: ID.loss,
  time_left: ID.readyIn,
  time_left_label: 'shower ready in',
  info: [{ entity: ID.left }, { entity: ID.minutesLeft, label: 'of shower' }],
  hot_temp: ID.hot,
  cold_temp: ID.cold,
  buttons: [preheat],
};

const eight = Array.from({ length: 8 }, (_, i) => `sensor.layer_${i + 1}`);

export const scenarios: Array<[string, Record<string, unknown>, States]> = [
  ['idle', fullConfig, states({ p: 78, e: 8.0, t3: 65.4, t2: 63.1, t1: 59.8, l: 165, m: 21 })],
  [
    'charging (preheat on)',
    fullConfig,
    states({
      p: 52,
      e: 5.3,
      t3: 66.1,
      t2: 61.0,
      t1: 52.4,
      c: 'on',
      cp: 4800,
      fl: 62.3,
      rt: 57.8,
      fr: 10.4,
      tl: 10,
      l: 110,
      m: 14,
      ph: 'on',
    }),
  ],
  [
    'shower',
    fullConfig,
    states({ p: 31, e: 3.2, t3: 63.0, t2: 55.2, t1: 41.7, dp: 9.1, l: 66, m: 8, ho: 54.6, co: 10.9 }),
  ],
  [
    'running out',
    fullConfig,
    states({ p: 4, e: 0.3, t3: 39.6, t2: 29.8, t1: 15.7, dp: 16, l: 10, m: 1, ho: 42.3, co: 10.8 }),
  ],
  [
    'standing full (mixed)',
    fullConfig,
    states({ p: 86, e: 7.1, t3: 54.8, t2: 56.0, t1: 57.5, l: 150, m: 19 }),
  ],
  [
    '5 min after a shower (settling)',
    fullConfig,
    states({ p: 40, e: 3.3, t3: 55.1, t2: 50.2, t1: 22.4, dago: 5, l: 70, m: 9 }),
  ],
  ['percent only', { percent: ID.percent, charging: ID.charging }, states({ p: 60, c: 'on' })],
  [
    'one temperature, unavailable button',
    {
      temperatures: [ID.middle],
      energy: ID.energy,
      buttons: [{ ...preheat, entity: 'input_boolean.missing' }],
    },
    states({ e: 6.1, t2: 60.2 }),
  ],
  [
    'everything unavailable',
    fullConfig,
    states({
      p: 'unavailable',
      e: 'unavailable',
      t3: 'unavailable',
      t2: 'unknown',
      t1: 'unavailable',
      l: 'unknown',
      m: 'unavailable',
      ho: 'unavailable',
      co: 'unavailable',
      dp: 9,
    }),
  ],
  [
    '8 temperatures',
    { percent: ID.percent, temperatures: eight, title: 'Store <b>&</b>' },
    Object.fromEntries([...eight.map((id, i) => [id, s(66 - i * 4, '°C')]), [ID.percent, s(55, '%')]]),
  ],
];
