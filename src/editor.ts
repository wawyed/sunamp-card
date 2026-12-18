import { css, html, LitElement, nothing } from 'lit';
import type { Hass } from './types';

type Obj = Record<string, unknown>;

export const LABELS: Record<string, string> = {
  title: 'Title',
  percent: 'Charge (%)',
  temperatures: 'Temperatures (top to bottom)',
  energy: 'Energy stored (kWh)',
  charging: 'Charging (on/off)',
  charge_power: 'Charge power',
  flow_temp: 'Flow temperature (in)',
  return_temp: 'Return temperature (out)',
  flow_rate: 'Flow rate',
  draw_power: 'Hot water draw power',
  standby_power: 'Standby loss power',
  time_left: 'Time until ready',
  time_left_label: 'Time label (default "ready in")',
  hot_temp: 'Water temperature going out',
  cold_temp: 'Water temperature coming in',
  low_temp: 'Running out below',
  melt_point: 'Melt point',
  settle_minutes: 'Settle after a draw (min)',
  active_threshold: 'Active above (W)',
};

/** ha-form fields. info, buttons and the card's actions stay in YAML (the editor keeps them as they are). */
export function editorSchema(): object[] {
  const e = (name: string, domain?: string) => ({ name, selector: { entity: domain ? { domain } : {} } });
  return [
    { name: 'title', selector: { text: {} } },
    e('percent', 'sensor'),
    {
      name: 'temperatures',
      selector: { entity: { multiple: true, reorder: true, filter: { domain: 'sensor' } } },
    },
    e('energy', 'sensor'),
    e('charging', 'binary_sensor'),
    e('charge_power', 'sensor'),
    e('flow_temp', 'sensor'),
    e('return_temp', 'sensor'),
    e('flow_rate', 'sensor'),
    e('draw_power', 'sensor'),
    e('standby_power', 'sensor'),
    e('time_left', 'sensor'),
    e('hot_temp', 'sensor'),
    e('cold_temp', 'sensor'),
    { name: 'low_temp', selector: { number: { mode: 'box', step: 1 } } },
    { name: 'time_left_label', selector: { text: {} } },
    { name: 'melt_point', selector: { number: { mode: 'box', step: 0.5 } } },
    { name: 'settle_minutes', selector: { number: { mode: 'box', min: 0, step: 5 } } },
    { name: 'active_threshold', selector: { number: { mode: 'box', min: 0, step: 10 } } },
  ];
}

const empty = (v: unknown) => v === '' || v === undefined || v === null;

/** The config after a change from the form: cleared fields are removed, empty temperature pickers dropped,
 * every key the form does not show kept as it is. */
export function applyChange(config: Obj, value: Obj): Obj {
  const out: Obj = { ...config, ...value };
  if (Array.isArray(out.temperatures)) out.temperatures = out.temperatures.filter((t) => !empty(t));
  for (const [k, v] of Object.entries(out)) {
    if (empty(v) || (k === 'temperatures' && Array.isArray(v) && v.length === 0)) delete out[k];
  }
  return out;
}

export class SunampCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  static styles = css`
    p {
      color: var(--secondary-text-color);
      font-size: 13px;
    }
  `;

  hass?: Hass;
  private _config?: Obj;

  /** No validation here: the editor must open on a config that is not complete yet. */
  setConfig(config: Obj) {
    this._config = { ...config };
  }

  private _changed(ev: CustomEvent<{ value: Obj }>) {
    ev.stopPropagation();
    this._config = applyChange(this._config || {}, ev.detail.value);
    this.dispatchEvent(
      new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config: this._config } }),
    );
  }

  render() {
    if (!this._config) return nothing;
    return html`<ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${editorSchema()}
        .computeLabel=${(f: { name: string }) => LABELS[f.name] || f.name}
        @value-changed=${this._changed}
      ></ha-form>
      <p>Extra info and buttons: edit in YAML.</p>`;
  }
}
