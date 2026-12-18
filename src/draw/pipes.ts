import { nothing, svg, type SVGTemplateResult } from 'lit';
import type { Model, WaterReading } from '../types';
import { ent } from './battery';

const FLOW_TXT = '#e53935',
  CHARGE_TXT = '#ef6c00',
  DRAW_TXT = '#1e88e5';

const pipe = (name: string, d: string, colour: string, active: boolean) =>
  svg`<path data-pipe="${name}" d="${d}" stroke="${colour}" stroke-width="5" fill="none" class=${active ? 'flow' : nothing} opacity=${active ? nothing : '.2'}/>`;

const label = (x: number, y: number, colour: string, t: string, id: string | null) =>
  svg`<text data-entity=${ent(id)} x="${x}" y="${y}" font-size="12" font-weight="500" fill="${colour}">${t}</text>`;

/** One right-hand label: the reading with its word under it, else the plain name of the pipe. */
function side(w: WaterReading | null, plain: string, colour: string, y: number, plainY: number) {
  if (!w) return label(212, plainY, colour, plain, null);
  return svg`<text data-entity=${ent(w.entity)} x="206" y="${y}" font-size="13" font-weight="500" fill="${colour}">${w.text}</text><text data-entity=${ent(w.entity)} x="206" y="${y + 12}" font-size="10" fill="${colour}">${w.word}</text>`;
}

export function pipesTemplate(m: Model): SVGTemplateResult {
  const { hot, cold } = m.water;
  return svg`${pipe('flow', 'M0 50 H60', '#ef5350', m.charging)}${pipe('ret', 'M60 205 H0', '#ffa726', m.charging)}${pipe('hot', 'M200 50 H260', '#ffb74d', m.drawing)}${pipe('cold', 'M260 205 H200', '#42a5f5', m.drawing)}${
    m.pipes.flow ? label(0, 42, FLOW_TXT, m.pipes.flow.text, m.pipes.flow.entity) : nothing
  }${m.pipes.ret ? label(0, 225, CHARGE_TXT, m.pipes.ret.text, m.pipes.ret.entity) : nothing}${
    m.drawing
      ? svg`${side(hot, 'hot', hot && hot.low ? FLOW_TXT : CHARGE_TXT, 32, 42)}${side(cold, 'cold', DRAW_TXT, 224, 225)}`
      : nothing
  }`;
}
