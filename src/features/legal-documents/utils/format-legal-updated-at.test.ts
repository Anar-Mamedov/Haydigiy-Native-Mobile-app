import { formatLegalUpdatedAt } from './format-legal-updated-at';

describe('formatLegalUpdatedAt', () => {
  it('formats the publish date like the web ("Son güncelleme: 18.11.2026")', () => {
    expect(formatLegalUpdatedAt('2026-11-18T00:00:00+03:00')).toBe('18.11.2026');
  });

  it('uses the Istanbul day for times late in the UTC day', () => {
    expect(formatLegalUpdatedAt('2026-11-17T22:30:00Z')).toBe('18.11.2026');
  });

  it('returns null for an empty or invalid date', () => {
    expect(formatLegalUpdatedAt(null)).toBeNull();
    expect(formatLegalUpdatedAt('')).toBeNull();
    expect(formatLegalUpdatedAt('not-a-date')).toBeNull();
  });
});
