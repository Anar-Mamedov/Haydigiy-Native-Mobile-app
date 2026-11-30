import type { InstagramFeedFilter } from '@/services/customer-satisfaction.service';

export const customerSatisfactionKeys = {
  all: ['customer-satisfaction'] as const,
  instagram: (filter: InstagramFeedFilter) => [...customerSatisfactionKeys.all, 'instagram', { filter }] as const,
  reviews: () => [...customerSatisfactionKeys.all, 'reviews'] as const,
};
