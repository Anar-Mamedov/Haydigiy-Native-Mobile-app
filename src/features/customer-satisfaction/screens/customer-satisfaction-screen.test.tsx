import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { CustomerSatisfactionScreen } from './customer-satisfaction-screen';

let mockParams: Record<string, string> = {};
const mockInstagram = jest.fn();
const mockReviews = jest.fn();

jest.mock('expo-router', () => ({
  router: { dismissTo: jest.fn(), push: jest.fn() },
  useIsFocused: () => true,
  useLocalSearchParams: () => mockParams,
  useRouter: () => ({ back: jest.fn(), canGoBack: () => true, push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ bottom: 0, left: 0, right: 0, top: 0 }),
}));

jest.mock('@/features/promotions/components/top-banner', () => ({
  TopBanner: () => null,
}));

jest.mock('../api/customer-satisfaction.queries', () => ({
  useInstagramFeedQuery: () => mockInstagram(),
  useReviewGalleryQuery: () => mockReviews(),
}));

const query = (pages: unknown[] | undefined, overrides: Record<string, unknown> = {}) => ({
  data: pages ? { pages } : undefined,
  fetchNextPage: jest.fn(),
  hasNextPage: false,
  isError: false,
  isFetchNextPageError: false,
  isFetchingNextPage: false,
  isPending: !pages,
  isRefetching: false,
  refetch: jest.fn(),
  ...overrides,
});

const instagramPage = {
  disabled: false,
  items: [
    {
      commentsCount: 3,
      frames: [{ altText: null, imageUrl: 'https://scontent.cdninstagram.com/a.jpg' }],
      id: 'A',
      imageUrl: 'https://scontent.cdninstagram.com/a.jpg',
      isReel: false,
      likeCount: 12,
      permalink: 'https://www.instagram.com/p/A/',
      type: 'image',
    },
  ],
  nextCursor: null,
  profile: {
    avatarUrl: null,
    biography: null,
    followersCount: 36907,
    followsCount: 1,
    mediaCount: 9326,
    name: 'Haydigiy Memnuniyet',
    profileUrl: 'https://www.instagram.com/haydigiymemnuniyet/',
    username: 'haydigiymemnuniyet',
    website: null,
  },
};

const reviewPage = {
  disabled: false,
  items: [
    {
      comment: 'Çok beğendim',
      id: 7,
      imageUrl: 'https://cdn.haydigiy.com/reviews/a.jpg',
      product: { imageUrl: null, name: 'Bluz', slug: 'bluz-1', url: null },
      rating: 5,
      reviewer: null,
    },
  ],
  nextCursor: null,
};

const disabledPage = { disabled: true, items: [], nextCursor: null };

beforeEach(() => {
  mockParams = {};
});

describe('CustomerSatisfactionScreen', () => {
  it('opens on the Instagram tab with the profile header and switches to the reviews tab', () => {
    mockInstagram.mockReturnValue(query([instagramPage]));
    mockReviews.mockReturnValue(query([reviewPage]));
    renderWithTamagui(<CustomerSatisfactionScreen />);

    expect(screen.getByText('haydigiymemnuniyet')).toBeTruthy();
    expect(screen.getByText('9.326')).toBeTruthy();
    expect(screen.getByText('36,9 B')).toBeTruthy();
    expect(screen.getByTestId('instagram-tile-A')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('Müşteri Yorumları'));
    expect(screen.getByLabelText('Bluz ürün sayfasına git')).toBeTruthy();
  });

  it('opens the reviews tab from ?sekme=yorumlar', () => {
    mockParams = { sekme: 'yorumlar' };
    mockInstagram.mockReturnValue(query([instagramPage]));
    mockReviews.mockReturnValue(query([reviewPage]));
    renderWithTamagui(<CustomerSatisfactionScreen />);

    expect(screen.getByTestId('review-gallery-list')).toBeTruthy();
    expect(screen.queryByTestId('instagram-feed-list')).toBeNull();
  });

  it('hides the tab of a section switched off in the panel and shows the other one alone', () => {
    mockParams = { sekme: 'yorumlar' };
    mockInstagram.mockReturnValue(query([instagramPage]));
    mockReviews.mockReturnValue(query([disabledPage]));
    renderWithTamagui(<CustomerSatisfactionScreen />);

    expect(screen.queryByLabelText('Müşteri Yorumları')).toBeNull();
    expect(screen.getByTestId('instagram-feed-list')).toBeTruthy();
  });

  it('shows a short note when both sections are off', () => {
    mockInstagram.mockReturnValue(query([disabledPage]));
    mockReviews.mockReturnValue(query([disabledPage]));
    renderWithTamagui(<CustomerSatisfactionScreen />);

    expect(screen.getByText('Bu sayfa yakında.')).toBeTruthy();
  });

  it('offers a retry instead of a technical error when the first page fails', () => {
    const refetch = jest.fn();
    mockInstagram.mockReturnValue(query([], { data: undefined, isError: true, isPending: false, refetch }));
    mockReviews.mockReturnValue(query([reviewPage]));
    renderWithTamagui(<CustomerSatisfactionScreen />);

    fireEvent.press(screen.getByText('Tekrar Dene'));
    expect(refetch).toHaveBeenCalled();
  });
});
