import { formatSizeDisplayName } from './size-display-name';

describe('formatSizeDisplayName', () => {
  it('appends the product specific label right after a numeric size', () => {
    expect(formatSizeDisplayName({ name: '27', label: 'S' })).toBe('27(S)');
  });

  it('shows the plain name when there is no label', () => {
    expect(formatSizeDisplayName({ name: '27' })).toBe('27');
    expect(formatSizeDisplayName({ name: '27', label: null })).toBe('27');
    expect(formatSizeDisplayName({ name: '27', label: '   ' })).toBe('27');
  });

  it('trims the name and the label', () => {
    expect(formatSizeDisplayName({ name: ' 27 ', label: ' S ' })).toBe('27(S)');
  });

  it('keeps the existing spaced second name', () => {
    expect(formatSizeDisplayName({ name: '38', name2: 'M' })).toBe('38 (M)');
  });

  it('shows the label and a different second name together', () => {
    expect(formatSizeDisplayName({ name: '27', label: 'S', name2: '36-38' })).toBe('27(S) (36-38)');
  });

  it('does not repeat a label that equals the size name', () => {
    expect(formatSizeDisplayName({ name: 'S', label: 's' })).toBe('S');
  });

  it('does not repeat a second name that equals the label', () => {
    expect(formatSizeDisplayName({ name: '27', label: 'S', name2: 'S' })).toBe('27(S)');
  });
});
