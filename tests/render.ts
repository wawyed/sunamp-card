import { render } from 'lit';
import { normalizeConfig } from '../src/config';
import { drawCard } from '../src/draw/card';
import { buildModel } from '../src/model';
import type { States } from '../src/types';

/** Lit leaves comment markers in the DOM: drop them so markup can be compared and matched. */
export const clean = (s: string) => s.replace(/<!--[\s\S]*?-->/g, '');

export function draw(
  config: Record<string, unknown>,
  states: States,
  nowMs?: number,
  drawSince?: number | null,
) {
  const c = normalizeConfig(config);
  const el = document.createElement('div');
  render(drawCard(buildModel(states, c, nowMs, drawSince), c), el);
  return {
    el,
    q: (selector: string) => el.querySelector(selector),
    qa: (selector: string) => [...el.querySelectorAll(selector)],
    html: clean(el.innerHTML),
  };
}
