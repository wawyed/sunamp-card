// @vitest-environment happy-dom
import { beforeAll, describe, expect, it } from 'vitest';
import { applyChange, editorSchema, LABELS, type SunampCardEditor } from '../src/editor';

beforeAll(async () => {
  await import('../src/index');
});

const names = () => editorSchema().map((f) => (f as { name: string }).name);

describe('editor schema', () => {
  it('has the single-value fields and the temperatures list', () => {
    expect(names()).toEqual([
      'title',
      'percent',
      'temperatures',
      'energy',
      'charging',
      'charge_power',
      'flow_temp',
      'return_temp',
      'flow_rate',
      'draw_power',
      'standby_power',
      'time_left',
      'hot_temp',
      'cold_temp',
      'low_temp',
      'time_left_label',
      'melt_point',
      'settle_minutes',
      'active_threshold',
    ]);
  });
  it('temperatures are several sensors in an order the user can change', () => {
    const t = editorSchema().find((f) => (f as { name: string }).name === 'temperatures');
    expect(t).toEqual({
      name: 'temperatures',
      selector: { entity: { multiple: true, reorder: true, filter: { domain: 'sensor' } } },
    });
  });
  it('every field has a label; the old labels are unchanged', () => {
    for (const n of names()) expect(LABELS[n], n).toBeTruthy();
    expect(LABELS.percent).toBe('Charge (%)');
    expect(LABELS.hot_temp).toBe('Water temperature going out');
    expect(LABELS.temperatures).toBe('Temperatures (top to bottom)');
  });
});

describe('applying a change', () => {
  const yamlOnly = {
    type: 'custom:sunamp-card',
    grid_options: { columns: 'full' },
    entity: 'sensor.e',
    info: [{ entity: 'sensor.i' }],
    buttons: [{ name: 'B', tap_action: { action: 'toggle' } }],
    tap_action: { action: 'more-info' },
    hold_action: { action: 'none' },
  };
  it('keeps the keys the editor does not show', () => {
    const out = applyChange({ ...yamlOnly, percent: 'sensor.p' }, { percent: 'sensor.q' });
    expect(out).toEqual({ ...yamlOnly, percent: 'sensor.q' });
  });
  it('a cleared field removes its key', () => {
    for (const cleared of ['', undefined, null]) {
      expect(applyChange({ percent: 'sensor.p', title: 'T' }, { title: cleared })).toEqual({
        percent: 'sensor.p',
      });
    }
  });
  it('an emptied temperature picker leaves no empty entry (Review Focus 4)', () => {
    expect(
      applyChange(
        { temperatures: ['sensor.a', 'sensor.b'] },
        { temperatures: ['sensor.a', '', null, 'sensor.b'] },
      ),
    ).toEqual({
      temperatures: ['sensor.a', 'sensor.b'],
    });
  });
  it('an emptied temperatures list removes the key', () => {
    expect(applyChange({ percent: 'sensor.p', temperatures: ['sensor.a'] }, { temperatures: [] })).toEqual({
      percent: 'sensor.p',
    });
  });
  it('keeps the order the user picked', () => {
    expect(
      applyChange({ temperatures: ['sensor.a', 'sensor.b'] }, { temperatures: ['sensor.b', 'sensor.a'] })
        .temperatures,
    ).toEqual(['sensor.b', 'sensor.a']);
  });
});

describe('editor element', () => {
  async function editor(config: Record<string, unknown>) {
    const el = document.createElement('sunamp-card-editor') as SunampCardEditor;
    el.hass = { states: {} };
    el.setConfig(config);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  const form = (el: SunampCardEditor) =>
    el.shadowRoot?.querySelector('ha-form') as HTMLElement & { data: unknown };

  it('opens on a config that is not valid yet (Review Focus 5)', async () => {
    const el = await editor({ type: 'custom:sunamp-card' });
    expect(form(el)).not.toBeNull();
    expect(form(el).data).toEqual({ type: 'custom:sunamp-card' });
  });
  it('sends the changed config and keeps YAML-only keys', async () => {
    const el = await editor({
      type: 'custom:sunamp-card',
      percent: 'sensor.p',
      info: [{ entity: 'sensor.i' }],
    });
    const got: unknown[] = [];
    el.addEventListener('config-changed', (e) => got.push((e as CustomEvent).detail.config));
    form(el).dispatchEvent(
      new CustomEvent('value-changed', {
        detail: {
          value: {
            type: 'custom:sunamp-card',
            percent: 'sensor.p',
            temperatures: ['sensor.t'],
            info: [{ entity: 'sensor.i' }],
          },
        },
      }),
    );
    expect(got).toEqual([
      {
        type: 'custom:sunamp-card',
        percent: 'sensor.p',
        temperatures: ['sensor.t'],
        info: [{ entity: 'sensor.i' }],
      },
    ]);
  });
  it('says what stays in YAML', async () => {
    const el = await editor({ percent: 'sensor.p' });
    expect(el.shadowRoot?.textContent).toContain('Extra info and buttons: edit in YAML.');
  });
});
