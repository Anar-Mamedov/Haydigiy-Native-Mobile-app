import {
  mapInstagramFeedPage,
  mapInstagramShowcase,
  mapReviewGalleryPage,
  mapReviewShowcase,
} from './customer-satisfaction.mapper';

const IMG = 'https://scontent.cdninstagram.com/v/a.jpg?x=1';

const post = (overrides: Record<string, unknown> = {}) => ({
  caption: 'açıklama',
  comments_count: 3,
  id: '1791',
  image_url: IMG,
  is_reel: false,
  like_count: 12,
  media: [{ alt_text: null, image_url: IMG, type: 'image', video_url: null }],
  permalink: 'https://www.instagram.com/p/ORNEK/',
  type: 'image',
  video_url: null,
  ...overrides,
});

const review = (overrides: Record<string, unknown> = {}) => ({
  comment: 'Çok beğendim',
  id: 26878,
  image_url: 'https://cdn.haydigiy.com/reviews/a.jpg',
  product: { image: null, name: 'Bluz', slug: 'bluz-bordo-527122263-100604', url: 'https://haydigiy.com/bluz-bordo-527122263-100604' },
  rating: 5,
  reviewer: 'A**e Y****z',
  ...overrides,
});

describe('mapInstagramFeedPage', () => {
  it('maps posts, cursor and profile; missing profile fields stay null instead of being invented', () => {
    const page = mapInstagramFeedPage({
      items: [post()],
      next_cursor: 'djEu',
      profile: { biography: '', followers_count: 36907, name: null, profile_url: 'https://www.instagram.com/haydigiymemnuniyet/', username: 'haydigiymemnuniyet' },
    });

    expect(page.disabled).toBe(false);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ commentsCount: 3, id: '1791', imageUrl: IMG, likeCount: 12 });
    expect(page.nextCursor).toBe('djEu');
    expect(page.profile).toMatchObject({ biography: null, followersCount: 36907, mediaCount: null, name: null, username: 'haydigiymemnuniyet' });
  });

  it('reports a section switched off in the panel (503 disabled) as a disabled, finished page', () => {
    expect(mapInstagramFeedPage(null)).toEqual({ disabled: true, items: [], nextCursor: null, profile: null });
  });

  it('drops posts without a cover, without an https permalink or with a non-https image', () => {
    const page = mapInstagramFeedPage({
      items: [
        post({ id: 'a', image_url: null, media: [] }),
        post({ id: 'b', permalink: 'javascript:alert(1)' }),
        post({ id: 'c', image_url: 'http://x/y.jpg', media: [] }),
        post({ id: 'd' }),
      ],
      next_cursor: null,
    });

    expect(page.items.map((item) => item.id)).toEqual(['d']);
    expect(page.nextCursor).toBeNull();
  });

  it('takes carousel frames from the media list and keeps a hidden like count as null', () => {
    const page = mapInstagramFeedPage({
      items: [
        post({
          id: 'car',
          like_count: null,
          media: [{ alt_text: 'bir', image_url: 'https://x/1.jpg' }, { image_url: null }, { image_url: 'https://x/2.jpg' }],
          type: 'carousel',
        }),
      ],
    });

    expect(page.items[0].frames.map((frame) => frame.imageUrl)).toEqual(['https://x/1.jpg', 'https://x/2.jpg']);
    expect(page.items[0].frames[0].altText).toBe('bir');
    expect(page.items[0].likeCount).toBeNull();
  });
});

describe('mapReviewGalleryPage', () => {
  it('keeps the masked name as sent, leaves a photo-only review without text and clamps the rating', () => {
    const page = mapReviewGalleryPage({
      items: [review(), review({ comment: null, id: 2, rating: 9 }), review({ id: 3, image_url: null }), review({ id: 4, product: null })],
      next_cursor: 'o24',
    });

    expect(page.items.map((item) => item.id)).toEqual([26878, 2]);
    expect(page.items[0].reviewer).toBe('A**e Y****z');
    expect(page.items[1].comment).toBeNull();
    expect(page.items[1].rating).toBe(5);
    expect(page.nextCursor).toBe('o24');
  });

  it('rejects an unsafe slug so the card falls back to the product url', () => {
    const [item] = mapReviewGalleryPage({ items: [review({ product: { name: 'Bluz', slug: '../x', url: 'https://haydigiy.com/bluz' } })] }).items;

    expect(item.product.slug).toBeNull();
    expect(item.product.url).toBe('https://haydigiy.com/bluz');
  });
});

describe('home strip content', () => {
  it('maps title, icon, color, background and autoplay settings from the design wizard', () => {
    const showcase = mapInstagramShowcase({
      autoplay: true,
      autoplay_delay: 60000,
      items: [{ id: 1, image: 'https://cdn.haydigiy.com/banners/x.webp' }],
      post_limit: 24,
      posts: [post(), post({ id: 'x', image_url: null, media: [] })],
      title: '  Instagram Memnuniyet  ',
      title_color: 'light',
      title_icon: 'instagram',
    });

    expect(showcase).toMatchObject({
      autoplay: true,
      autoplayDelay: 10000,
      backgroundImage: 'https://cdn.haydigiy.com/banners/x.webp',
      title: 'Instagram Memnuniyet',
      titleColor: 'light',
      titleIcon: 'instagram',
    });
    expect(showcase.posts).toHaveLength(1);
  });

  it('falls back to safe defaults for unknown values and an empty title', () => {
    const showcase = mapReviewShowcase({ items: [{ id: 1, image: null }], reviews: [review()], title: '', title_color: 'mor', title_icon: 'rocket' });

    expect(showcase).toMatchObject({ autoplay: false, autoplayDelay: 4000, backgroundImage: null, title: '', titleColor: 'dark', titleIcon: 'none' });
    expect(showcase.reviews).toHaveLength(1);
    expect(mapReviewShowcase(undefined).reviews).toEqual([]);
  });
});
