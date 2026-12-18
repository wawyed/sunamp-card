import { nothing, svg, type SVGTemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { Bar, Model } from '../types';

export const ent = (id: string | null | undefined) => ifDefined(id || undefined);

/** Thin bar on the frame's right edge, filled from the bottom; stripes inside the fill show the direction. */
export function barTemplate(b: Bar, Y: number, HH: number): SVGTemplateResult {
  const x = 183,
    w = 8,
    fh = HH * b.level,
    fy = Y + HH - fh;
  const stripes: SVGTemplateResult[] = [];
  if (fh > 0 && b.dir) {
    // Stripes every 10 px, one period beyond each end so the loop has no gap.
    for (let y = fy - 10; y < Y + HH + 10; y += 10) {
      stripes.push(
        svg`<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="4" fill="#fff" opacity=".35"/>`,
      );
    }
  }
  return svg`<g data-part="bar" data-entity=${ent(b.entity)}><rect x="${x}" y="${Y}" width="${w}" height="${HH}" rx="4" fill="#888" opacity=".25"/>${
    fh > 0
      ? svg`<clipPath id="sunamp-bar-clip"><rect x="${x}" y="${fy.toFixed(1)}" width="${w}" height="${fh.toFixed(1)}" rx="4"/></clipPath><rect x="${x}" y="${fy.toFixed(1)}" width="${w}" height="${fh.toFixed(1)}" rx="4" fill="${b.color}"/>${
          b.dir
            ? svg`<g clip-path="url(#sunamp-bar-clip)"><g class="bar-${b.dir}">${stripes}</g></g>`
            : nothing
        }`
      : nothing
  }</g>`;
}

function cellsTemplate(m: Model, X: number, Y: number, W: number, HH: number) {
  const n = m.cells.length,
    gap = 4,
    h = (HH - gap * (n - 1)) / n;
  const fs = Math.max(9, Math.min(15, h * 0.3));
  const cw = m.bar ? 112 : W,
    tx = X + cw / 2; // the bar takes the right edge of the frame
  return m.cells.map((c, i) => {
    const y = Y + i * (h + gap),
      mid = y + h / 2;
    const ty = m.showWords && c.word ? mid : mid + fs * 0.35;
    return svg`<g data-entity=${ent(c.entity)}><rect x="${X}" y="${y.toFixed(1)}" width="${cw}" height="${h.toFixed(1)}" rx="${Math.min(8, h / 4).toFixed(1)}" fill="${c.color}"/><text data-entity=${ent(c.entity)} x="${tx}" y="${ty.toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" font-weight="500" fill="${c.textColor}">${c.text}</text>${
      m.showWords && c.word
        ? svg`<text x="${tx}" y="${(mid + fs * 0.95).toFixed(1)}" font-size="9" text-anchor="middle" fill="${c.textColor}" opacity=".85">${c.word}</text>`
        : nothing
    }</g>`;
  });
}

export function batteryTemplate(m: Model): SVGTemplateResult {
  const X = 67,
    Y = 35,
    W = 126,
    HH = 186;
  const frame = svg`<rect x="60" y="28" width="140" height="200" rx="16" fill="var(--secondary-background-color, #2a2a2c)" stroke="#666" stroke-width="3"/>`;
  const smallCap = svg`<rect x="105" y="10" width="50" height="18" rx="4" fill="#555"/>`;
  if (m.cells.length) {
    const cap = m.cap
      ? svg`<rect x="95" y="6" width="70" height="22" rx="5" fill="#444"/><text data-part="cap" data-entity=${ent(m.cap.entity)} x="130" y="22" font-size="14" text-anchor="middle" fill="#fff" font-weight="600">${m.cap.text}</text>`
      : smallCap;
    return svg`${frame}${cap}${m.bar ? barTemplate(m.bar, Y, HH) : nothing}${cellsTemplate(m, X, Y, W, HH)}`;
  }
  const fh = HH * (m.fill || 0);
  const fill =
    fh > 0
      ? svg`<rect data-part="fill" x="${X}" y="${Y}" width="${W}" height="${fh.toFixed(1)}" rx="10" fill="#ff8a50"/>`
      : svg`<rect data-part="fill" x="${X}" y="${Y}" width="${W}" height="0" fill="#ff8a50"/>`;
  const text = m.cap
    ? svg`<text data-entity=${ent(m.cap.entity)} x="130" y="138" font-size="28" text-anchor="middle" font-weight="600" fill="${(m.fill || 0) > 0.55 ? '#1c1c1e' : 'var(--primary-text-color)'}">${m.cap.text}</text>`
    : nothing;
  return svg`${frame}${smallCap}${fill}${text}`;
}
