import { isFeedDisabled, uniqueFeedItems } from './feed-items';

describe('uniqueFeedItems', () => {
  it('flattens pages without adding an id twice and drops hidden (broken image) items', () => {
    const pages = [
      { disabled: false, items: [{ id: 1 }, { id: 2 }], nextCursor: 'o2' },
      { disabled: false, items: [{ id: 2 }, { id: 3 }, { id: 4 }], nextCursor: null },
    ];

    expect(uniqueFeedItems(pages, new Set(['3'])).map((item) => item.id)).toEqual([1, 2, 4]);
    expect(uniqueFeedItems(undefined)).toEqual([]);
  });

  it('treats a disabled first page as a hidden section', () => {
    expect(isFeedDisabled([{ disabled: true, items: [], nextCursor: null }])).toBe(true);
    expect(isFeedDisabled([{ disabled: false, items: [], nextCursor: null }])).toBe(false);
    expect(isFeedDisabled(undefined)).toBe(false);
  });
});
