import { describe, expect, it } from 'vitest';
import { color, phaseWord, textOn } from '../src/colour';

describe('colour', () => {
  it('blues solid, amber mixed, oranges to red molten (follows the bands)', () => {
    expect(color(40, 58)).toBe('#01579b');
    expect(color(30, 58)).toBe('#01579b');
    expect(color(53.99, 58)).toBe('#4fc3f7');
    expect(color(54, 58)).toBe('#ffe082');
    expect(color(59.99, 58)).toBe('#ffca28');
    expect(color(60, 58)).toBe('#ffa726');
    expect(color(72, 58)).toBe('#e64a19');
    expect(color(85, 58)).toBe('#e64a19');
    expect(color(118, 136)).toBe('#01579b');
    expect(color(132, 136)).toBe('#ffe082');
    expect(color(138, 136)).toBe('#ffa726');
  });
  it('text is dark on light colours, white on dark ones', () => {
    expect(textOn('#ffa726')).toBe('#1c1c1e');
    expect(textOn('#01579b')).toBe('#fff');
  });
  it('phase bands from melt_point', () => {
    expect(phaseWord(53.9, 58)).toBe('solid');
    expect(phaseWord(54, 58)).toBe('mixed');
    expect(phaseWord(59.9, 58)).toBe('mixed');
    expect(phaseWord(60, 58)).toBe('molten');
    expect(phaseWord(131.9, 136)).toBe('solid');
    expect(phaseWord(132, 136)).toBe('mixed');
    expect(phaseWord(138, 136)).toBe('molten');
  });
});
