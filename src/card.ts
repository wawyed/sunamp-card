import { LitElement } from 'lit';
import { gesture, resolveAction, type Target } from './actions';
import { normalizeConfig } from './config';
import { cardStyles, drawCard } from './draw/card';
import { buildModel, drawStart } from './model';
import type { Config, Hass, Model, States } from './types';

export class SunampCard extends LitElement {
  static styles = cardStyles;

  private _config?: Config;
  private _hass?: Hass;
  private _model?: Model;
  private _key = '';
  private _drawSince: number | null = null;
  private _seen?: number;

  static getConfigElement(): HTMLElement {
    return document.createElement('sunamp-card-editor');
  }

  /** A Sunamp-looking % sensor, else a temperature one, else a placeholder the editor lets the user replace. */
  static getStubConfig(hass?: { states?: States }) {
    const states = hass?.states || {};
    const ids = Object.keys(states).filter((id) => id.startsWith('sensor.') && id.includes('sunamp'));
    const pct = ids.find((id) => states[id].attributes?.unit_of_measurement === '%');
    const tmp = ids.find((id) => states[id].attributes?.device_class === 'temperature');
    return pct ? { percent: pct } : tmp ? { temperatures: [tmp] } : { percent: 'sensor.sunamp_percent' };
  }

  setConfig(config: unknown) {
    this._config = normalizeConfig(config);
    this._key = '';
    this._drawSince = null;
    this._refresh();
  }

  set hass(hass: Hass) {
    this._hass = hass;
    this._refresh();
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 6, min_columns: 4, rows: 'auto' };
  }

  /** Home Assistant sets hass on every state change anywhere: only redraw when the drawing would change.
   * Time-based words ("settling") flip at the next update (the sensors update often). */
  private _refresh() {
    if (!this._config || !this._hass) return;
    const now = Date.now();
    const states = this._hass.states;
    this._drawSince = drawStart(
      this._drawSince,
      buildModel(states, this._config, now).drawing,
      now,
      this._seen,
    );
    this._seen = now;
    const m = buildModel(states, this._config, now, this._drawSince);
    const key = JSON.stringify(m);
    if (key === this._key) return;
    this._key = key;
    this._model = m;
    this.requestUpdate();
  }

  render() {
    return this._model && this._config ? drawCard(this._model, this._config) : undefined;
  }

  private _fire(type: string, detail: unknown) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
  }

  /** One set of listeners on the shadow root, so a redraw in the middle of a press doesn't lose it. */
  protected firstUpdated() {
    const root = this.renderRoot;
    const targetOf = (ev: Event): Target => {
      const t = ev.composedPath()[0] as Element | Node | undefined;
      const el = t instanceof Element ? t : t?.parentElement;
      const b = el?.closest<HTMLElement>('[data-button]');
      if (b) return { button: Number(b.dataset.button) };
      const v = el?.closest<HTMLElement | SVGElement>('[data-entity]');
      return v ? { entity: v.getAttribute('data-entity') as string } : {};
    };
    let down: Target | null = null,
      t0 = 0,
      btn = 0;
    root.addEventListener('pointerdown', (ev) => {
      down = targetOf(ev);
      t0 = Date.now();
      btn = (ev as PointerEvent).button;
    });
    root.addEventListener('pointercancel', () => {
      down = null;
    });
    root.addEventListener('pointerup', (ev) => {
      const g = down && this._config && gesture(this._config, down, targetOf(ev), Date.now() - t0, btn);
      down = null;
      if (!g || !this._config || !this._hass) return;
      if (g.type === 'more-info') {
        this._fire('hass-more-info', { entityId: g.entity });
        return;
      }
      const a =
        g.type === 'button'
          ? resolveAction(this._config, g.index, 'tap', this._hass.states)
          : resolveAction(this._config, 'card', g.gesture, this._hass.states);
      if (a) this._fire('hass-action', a);
    });
  }
}
