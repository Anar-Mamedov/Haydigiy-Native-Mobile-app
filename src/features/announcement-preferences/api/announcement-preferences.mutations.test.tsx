import { createElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import { useAuthStore } from '@/features/auth/store/use-auth-store';
import { updateAnnouncementPreferencesDto } from '@/services/announcement-preferences.service';
import { AnnouncementPreferences } from '../types/announcement-preferences.types';
import { announcementPreferenceKeys } from './announcement-preferences.keys';
import { useUpdateAnnouncementPreferencesMutation } from './announcement-preferences.mutations';

jest.mock('@/services/announcement-preferences.service', () => ({
  updateAnnouncementPreferencesDto: jest.fn(),
}));

const mockUpdate = updateAnnouncementPreferencesDto as jest.MockedFunction<
  typeof updateAnnouncementPreferencesDto
>;

const queryKey = announcementPreferenceKeys.session('8');
const stored: AnnouncementPreferences = { email: true, sms: true, phone: true, whatsapp: false };
const preferences: AnnouncementPreferences = { email: true, sms: false, phone: false, whatsapp: true };

async function save(input: AnnouncementPreferences) {
  // `gcTime: Infinity`: önbellek temizleme zamanlayıcısı testten sonra Jest'i açık tutmasın.
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  queryClient.setQueryData(queryKey, stored);
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);

  const { result } = renderHook(() => useUpdateAnnouncementPreferencesMutation(), { wrapper });
  result.current.mutate(input);
  await waitFor(() => expect(result.current.isSuccess || result.current.isError).toBe(true));

  const cached = queryClient.getQueryData<AnnouncementPreferences>(queryKey);
  queryClient.clear();
  return { cached, isError: result.current.isError };
}

beforeEach(() => {
  jest.clearAllMocks();
  useAuthStore.setState({ isLoading: false, user: { id: '8', email: 'a@example.com', name: 'Anar' } });
});

/** Ekran ve Insider izin senkronu kaydedilen değeri bu önbellekten okur. */
describe('useUpdateAnnouncementPreferencesMutation', () => {
  it('caches the values the backend saved', async () => {
    mockUpdate.mockResolvedValue({
      data: { notify_email: false, notify_sms: false, notify_call: false, notify_whatsapp: 1 },
    });

    const { cached } = await save(preferences);

    expect(cached).toEqual({ email: false, sms: false, phone: false, whatsapp: true });
  });

  it('caches the sent values when the backend returns no saved values', async () => {
    mockUpdate.mockResolvedValue({});

    expect((await save(preferences)).cached).toEqual(preferences);
  });

  it('keeps the stored values when saving fails', async () => {
    mockUpdate.mockRejectedValue(new Error('network'));

    const { cached, isError } = await save(preferences);

    expect(isError).toBe(true);
    expect(cached).toEqual(stored);
  });
});
