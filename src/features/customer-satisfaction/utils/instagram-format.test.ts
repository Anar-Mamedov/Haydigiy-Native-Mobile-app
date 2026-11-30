import { formatProfileCount, instagramAccessibilityLabel, nextFrame, shortBio, slideOffsetMs, websiteLabel } from './instagram-format';

describe('formatProfileCount', () => {
  it('writes counts under 10.000 in full and larger ones in the short Turkish form', () => {
    expect(formatProfileCount(9326)).toBe('9.326');
    expect(formatProfileCount(1)).toBe('1');
    expect(formatProfileCount(36907)).toBe('36,9 B');
    expect(formatProfileCount(1_250_000)).toBe('1,3 Mn');
    expect(formatProfileCount(null)).toBeNull();
  });
});

describe('instagramAccessibilityLabel', () => {
  it('announces only the comment count when likes are hidden', () => {
    expect(instagramAccessibilityLabel({ commentsCount: 3, isReel: false, likeCount: null, type: 'image' })).toBe('Instagram gönderisi, 3 yorum');
    expect(instagramAccessibilityLabel({ commentsCount: 0, isReel: true, likeCount: 40, type: 'video' })).toBe('Instagram Reels, 40 beğeni, 0 yorum');
  });
});

describe('helpers', () => {
  it('cycles frames, staggers carousel starts and trims the bio on a word boundary', () => {
    expect(nextFrame(2, 3)).toBe(0);
    expect(nextFrame(0, 1)).toBe(0);
    expect(slideOffsetMs(4)).toBeLessThanOrEqual(2400);

    const bio = shortBio(`${'kelime '.repeat(40)}son`, 50);
    expect(bio?.truncated).toBe(true);
    expect(bio?.text.endsWith('…')).toBe(true);
    expect(bio?.text.includes('kelim…')).toBe(false);
    expect(websiteLabel('https://www.haydigiy.com/')).toBe('www.haydigiy.com');
  });
});
