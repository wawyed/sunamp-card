import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { normalizeConfig } from '../src/config';
import { editorSchema } from '../src/editor';

const files = [
  'README.md',
  ...readdirSync('docs')
    .filter((f) => f.endsWith('.md'))
    .map((f) => `docs/${f}`),
];
const read = (f: string) => readFileSync(f, 'utf8');
const examples = files.flatMap((file) =>
  [...read(file).matchAll(/```yaml\r?\n([\s\S]*?)```/g)]
    .map((m) => m[1])
    .filter((yaml) => yaml.includes('custom:sunamp-card'))
    .map((yaml, i) => [`${file} #${i + 1}`, yaml]),
);

/** Every key the card reads (README options table). */
const KEYS = [
  'type',
  'title',
  'percent',
  'energy',
  'temperatures',
  'melt_point',
  'settle_minutes',
  'charging',
  'charge_power',
  'flow_temp',
  'return_temp',
  'flow_rate',
  'time_left',
  'time_left_label',
  'draw_power',
  'standby_power',
  'hot_temp',
  'cold_temp',
  'low_temp',
  'active_threshold',
  'info',
  'buttons',
  'tap_action',
  'hold_action',
  'entity',
];

describe('documentation', () => {
  it('has examples to check', () => expect(examples.length).toBeGreaterThanOrEqual(4));
  it.each(examples)('%s is a valid config with known keys', (_name, yaml) => {
    const raw = parse(yaml);
    expect(() => normalizeConfig(raw)).not.toThrow();
    for (const key of Object.keys(raw)) expect(KEYS).toContain(key);
  });
  it('the README images have full addresses, so they show outside GitHub', () => {
    const links = [...read('README.md').matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link).toMatch(/^https:\/\//);
  });
  it('the README leaves the install steps out of the Marketplace listing', () => {
    const readme = read('README.md');
    const shown = readme.replace(
      /<!-- ha-marketplace:exclude-start -->[\s\S]*?<!-- ha-marketplace:exclude-end -->/g,
      '',
    );
    expect(readme).toContain('## Install');
    expect(shown).not.toContain('## Install');
    expect(shown).toContain('## Minimum config');
  });
  it('documents every config key and every editor field', () => {
    const configuration = read('docs/configuration.md');
    const fields = editorSchema().map((f) => (f as { name: string }).name);
    for (const key of new Set([...KEYS.filter((k) => k !== 'type'), ...fields])) {
      expect(configuration).toContain(`\`${key}\``);
    }
  });
  it('says it is not made by Sunamp', () => {
    expect(read('README.md')).toMatch(/not made or endorsed by Sunamp/i);
    expect(read('docs/index.md')).toMatch(/not made or endorsed by Sunamp/i);
  });
});
