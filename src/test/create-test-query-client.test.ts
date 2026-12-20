import { createTestQueryClient } from './create-test-query-client';

describe('createTestQueryClient', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('leaves no cache timer behind for queries and mutations', async () => {
    const queryClient = createTestQueryClient();

    queryClient.setQueryData(['urun'], { id: 1 });
    await queryClient
      .getMutationCache()
      .build(queryClient, { mutationFn: async () => 'tamam' })
      .execute(undefined);

    expect(queryClient.getQueryData(['urun'])).toEqual({ id: 1 });
    expect(jest.getTimerCount()).toBe(0);
  });

  it('does not retry unless the test asks for it', () => {
    expect(createTestQueryClient().getDefaultOptions()).toEqual({
      mutations: { gcTime: Infinity, retry: false },
      queries: { gcTime: Infinity, retry: false },
    });
  });

  it('keeps the cache timers off when a test overrides another option', () => {
    const { mutations, queries } = createTestQueryClient({
      mutations: { retry: 1 },
      queries: { staleTime: Infinity },
    }).getDefaultOptions();

    expect(mutations).toEqual({ gcTime: Infinity, retry: 1 });
    expect(queries).toEqual({ gcTime: Infinity, retry: false, staleTime: Infinity });
  });
});
