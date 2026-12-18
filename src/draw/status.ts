import { svg, type SVGTemplateResult } from 'lit';
import type { Model } from '../types';
import { ent } from './battery';

export function statusTemplate(m: Model): SVGTemplateResult {
  const colour = m.charging || m.drawing ? 'var(--primary-text-color)' : 'var(--secondary-text-color)';
  const parts = m.status.map(
    (s, i) => svg`${i ? svg`<tspan> · </tspan>` : ''}<tspan data-entity=${ent(s.entity)}>${s.text}</tspan>`,
  );
  return svg`<text x="130" y="246" font-size="12" text-anchor="middle" fill="${colour}">${parts}</text>`;
}
