import { describe, expect, it } from 'vitest';
import { normalizeSearchText } from './catalog.search';

describe('normalizeSearchText', () => {
  it('normalizes Arabic yeh and kaf to Persian forms for matching only', () => {
    const arabic = 'علي كريم';
    const persian = 'علی کریم';

    expect(normalizeSearchText(arabic)).toBe(normalizeSearchText(persian));
  });

  it('collapses whitespace and case-folds Latin text', () => {
    expect(normalizeSearchText('  Naqsh   e Jahan  ')).toBe('naqsh e jahan');
  });
});
