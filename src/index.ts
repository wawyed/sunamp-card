import { SunampCard } from './card';
import { SunampCardEditor } from './editor';

const TYPE = 'sunamp-card';

if (!customElements.get(`${TYPE}-editor`)) customElements.define(`${TYPE}-editor`, SunampCardEditor);

if (!customElements.get(TYPE)) {
  customElements.define(TYPE, SunampCard);
  const w = window as unknown as { customCards?: object[] };
  w.customCards = w.customCards || [];
  w.customCards.push({
    type: TYPE,
    name: 'Sunamp Card',
    description: 'A Sunamp heat battery as a live drawing',
    preview: true,
  });
}
