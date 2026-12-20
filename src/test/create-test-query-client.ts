import { DefaultOptions, QueryClient } from '@tanstack/react-query';

/**
 * Testlerin ortak `QueryClient`'ı. Testlerde `new QueryClient()` yerine bunu kullan.
 *
 * - `gcTime: Infinity`: varsayılan 5 dakikalık önbellek temizleme zamanlayıcısı, testler bittikten
 *   sonra Jest sürecini açık tutuyor. `Infinity` verilince zamanlayıcı hiç kurulmuyor.
 * - `retry: false`: hatalar yeniden denenmeden hemen görünsün. Yeniden denemeyi sınayan test
 *   `overrides` ile açar.
 */
export function createTestQueryClient(overrides: DefaultOptions = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      ...overrides,
      mutations: { gcTime: Infinity, retry: false, ...overrides.mutations },
      queries: { gcTime: Infinity, retry: false, ...overrides.queries },
    },
  });
}
