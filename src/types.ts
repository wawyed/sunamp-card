export interface HassEntity {
  entity_id?: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
}

export type States = Record<string, HassEntity>;

export interface Hass {
  states: States;
  themes?: { darkMode?: boolean };
}

export type ActionConfig = Record<string, unknown> & { action?: string };

export interface InfoItem {
  entity: string;
  label?: string;
}

export interface ButtonConfig {
  name?: string;
  icon?: string;
  entity?: string;
  active_name?: string;
  tap_action: ActionConfig;
  active_tap_action?: ActionConfig;
}

/** The card's YAML config with defaults applied. Keys and meanings are the README's options table. */
export interface Config {
  type?: string;
  title?: string;
  entity?: string;
  percent?: string;
  energy?: string;
  temperatures: string[];
  melt_point: number;
  settle_minutes: number;
  charging?: string;
  charge_power?: string;
  flow_temp?: string;
  return_temp?: string;
  flow_rate?: string;
  time_left?: string;
  time_left_label?: string;
  draw_power?: string;
  standby_power?: string;
  hot_temp?: string;
  cold_temp?: string;
  low_temp: number;
  active_threshold: number;
  info: InfoItem[];
  buttons: ButtonConfig[];
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  [key: string]: unknown;
}

/** A piece of text that opens its entity's more-info when tapped (entity null: not tappable). */
export interface Span {
  text: string;
  entity: string | null;
}

export interface Cell {
  entity: string;
  text: string;
  word: string;
  color: string;
  textColor: string;
}

export interface Bar {
  level: number;
  entity: string;
  dir: 'up' | 'down' | null;
  color: string;
}

export interface WaterReading {
  text: string;
  word: string;
  entity: string;
  low?: boolean;
}

export interface ButtonView {
  index: number;
  name: string;
  icon: string;
  lit: boolean;
  disabled: boolean;
}

/** Everything the drawing needs, worked out from states and config. */
export interface Model {
  cap: { text: string; entity: string } | null;
  cells: Cell[];
  bar: Bar | null;
  fill: number | null;
  showWords: boolean;
  charging: boolean;
  drawing: boolean;
  pipes: { flow: Span | null; ret: Span | null };
  water: { hot: WaterReading | null; cold: WaterReading | null };
  status: Span[];
  footer: { main: Span[]; sub: Span[] };
  buttons: ButtonView[];
}
