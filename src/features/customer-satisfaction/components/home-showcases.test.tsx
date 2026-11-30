import { fireEvent, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { HomeInstagramShowcase } from './home-instagram-showcase';
import { HomeReviewShowcase } from './home-review-showcase';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { dismissTo: jest.fn(), push: jest.fn() },
  useIsFocused: () => true,
  useRouter: () => ({ push: mockPush }),
}));

const post = (id: string, overrides: Record<string, unknown> = {}) => ({
  comments_count: 3,
  id,
  image_url: `https://scontent.cdninstagram.com/${id}.jpg`,
  is_reel: false,
  like_count: 12,
  permalink: `https://www.instagram.com/p/${id}/`,
  type: 'image',
  ...overrides,
});

const review = {
  comment: 'Çok beğendim',
  id: 7,
  image_url: 'https://cdn.haydigiy.com/reviews/a.jpg',
  product: { image: null, name: 'Bluz', slug: 'bluz-bordo-100604', url: 'https://haydigiy.com/bluz-bordo-100604' },
  rating: 5,
  reviewer: 'A**e Y****z',
};

beforeEach(() => {
  mockPush.mockClear();
});

describe('HomeInstagramShowcase', () => {
  it('renders nothing (title included) when the posts array arrives empty', () => {
    renderWithTamagui(<HomeInstagramShowcase content={{ posts: [], title: 'Instagram Memnuniyet', title_icon: 'instagram' }} width={355} />);

    expect(screen.queryByTestId('home-instagram-showcase')).toBeNull();
    expect(screen.queryByText('Instagram Memnuniyet')).toBeNull();
  });

  it('shows the panel title and cards; a card opens the post outside the app and "Tümünü gör" opens the page', () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    renderWithTamagui(
      <HomeInstagramShowcase content={{ posts: [post('A'), post('B', { is_reel: true, type: 'video' })], title: 'Instagram Memnuniyet' }} width={355} />,
    );

    expect(screen.getByText('Instagram Memnuniyet')).toBeTruthy();
    fireEvent.press(screen.getByTestId('instagram-strip-card-A'));
    expect(openURL).toHaveBeenCalledWith('https://www.instagram.com/p/A/');

    fireEvent.press(screen.getByLabelText('Instagram Memnuniyet: Tümünü gör'));
    expect(mockPush).toHaveBeenCalledWith('/musteri-memnuniyeti');
    openURL.mockRestore();
  });

  it('draws no title when the panel title is empty', () => {
    renderWithTamagui(<HomeInstagramShowcase content={{ posts: [post('A')], title: '' }} width={355} />);

    expect(screen.getByTestId('home-instagram-showcase')).toBeTruthy();
    expect(screen.queryByRole('header')).toBeNull();
  });
});

describe('HomeReviewShowcase', () => {
  it('opens the native product screen from a review card and the reviews tab from "Tümünü gör"', () => {
    renderWithTamagui(<HomeReviewShowcase content={{ reviews: [review], title: '📸 Popüler Yorumlar' }} width={355} />);

    fireEvent.press(screen.getByLabelText('Bluz ürün sayfasına git'));
    expect(mockPush).toHaveBeenCalledWith({ params: { id: 'bluz-bordo-100604' }, pathname: '/product/[id]' });

    fireEvent.press(screen.getByLabelText('📸 Popüler Yorumlar: Tümünü gör'));
    expect(mockPush).toHaveBeenCalledWith('/musteri-memnuniyeti?sekme=yorumlar');
  });

  it('renders nothing when there are no reviews to show', () => {
    renderWithTamagui(<HomeReviewShowcase content={{ reviews: [] }} width={355} />);

    expect(screen.queryByTestId('home-review-showcase')).toBeNull();
  });
});
