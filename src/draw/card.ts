import { html, nothing, type TemplateResult } from 'lit';
import type { Config, Model, Span } from '../types';
import { batteryTemplate, ent } from './battery';
import { pipesTemplate } from './pipes';
import { statusTemplate } from './status';

export { cardStyles } from './styles';

const spans = (list: Span[]) =>
  list.map((s, i) => html`${i ? ' · ' : ''}<span data-entity=${ent(s.entity)}>${s.text}</span>`);

/** Model + config -> the card's contents (inside the shadow root). */
export function drawCard(m: Model, c: Config): TemplateResult {
  return html`<ha-card
    >${c.title ? html`<div class="title">${c.title}</div>` : nothing}<svg
      viewBox="0 0 260 252"
      role="img"
      aria-label="Sunamp"
    >
      ${pipesTemplate(m)}${batteryTemplate(m)}${statusTemplate(m)}</svg
    >${m.footer.main.length ? html`<div class="main">${spans(m.footer.main)}</div>` : nothing}${
      m.footer.sub.length ? html`<div class="sub">${spans(m.footer.sub)}</div>` : nothing
    }${
      m.buttons.length
        ? html`<div class="btns">
            ${m.buttons.map(
              (b) =>
                html`<div
                  class="btn${b.lit ? ' on' : ''}${b.disabled ? ' disabled' : ''}"
                  data-button="${b.index}"
                  role="button"
                >
                  <ha-icon icon="${b.icon}"></ha-icon><span>${b.name}</span>
                </div>`,
            )}
          </div>`
        : nothing
    }</ha-card
  >`;
}
