import { createElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import { insiderTracker } from '@/features/insider/services/insider-tracker';
import { updateAnnouncementPreferencesDto } from '@/services/announcement-preferences.service';
import { AnnouncementPreferences } from '../types/announcement-preferences.types';
import { useUpdateAnnouncementPreferencesMutation } from './announcement-preferences.mutations';

jest.mock('@/services/announcement-preferences.service', () => ({
  updateAnnouncementPreferencesDto: jest.fn(),
}));

jest.mock('@/features/insider/services/insider-tracker', () => ({
  insiderTracker: {
    setWhatsappOptin: jest.fn(),
  },
}));

const mockUpdate = updateAnnouncementPreferencesDto as jest.MockedFunction<
  typeof updateAnnouncementPreferencesDto
>;
const trackerMock = insiderTracker as jest.Mocked<typeof insiderTracker>;

const preferences: AnnouncementPreferences = { email: true, sms: true, phone: false, whatsapp: true };

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

async function save(input: AnnouncementPreferences) {
  const { result } = renderHook(() => useUpdateAnnouncementPreferencesMutation(), { wrapper });
  result.current.mutate(input);
  await waitFor(() => expect(result.current.isSuccess || result.current.isError).toBe(true));
  return result.current;
}

beforeEach(() => {
  jest.clearAllMocks();
});

/** Duyuru Tercihlerim'de kaydedilen WhatsApp izni Insider'a `whatsapp_optin` olarak gider (HMA-81). */
describe('useUpdateAnnouncementPreferencesMutation', () => {
  it('writes the WhatsApp choice the backend saved to Insider', async () => {
    mockUpdate.mockResolvedValue({
      data: { notify_email: true, notify_sms: true, notify_call: false, notify_whatsapp: true },
    });

    await save(preferences);

    expect(trackerMock.setWhatsappOptin).toHaveBeenCalledWith(true);
  });

  it('sends a turned-off WhatsApp choice as false', async () => {
    mockUpdate.mockResolvedValue({
      data: { notify_email: true, notify_sms: true, notify_call: false, notify_whatsapp: 0 },
    });

    await save({ ...preferences, whatsapp: false });

    expect(trackerMock.setWhatsappOptin).toHaveBeenCalledWith(false);
  });

  it('uses the sent choice when the backend returns no saved values', async () => {
    mockUpdate.mockResolvedValue({});

    await save(preferences);

    expect(trackerMock.setWhatsappOptin).toHaveBeenCalledWith(true);
  });

  it('leaves Insider alone when the backend does not know the WhatsApp preference', async () => {
    mockUpdate.mockResolvedValue({ data: { notify_email: true, notify_sms: true, notify_call: false } });

    await save({ ...preferences, whatsapp: null });

    expect(trackerMock.setWhatsappOptin).not.toHaveBeenCalled();
  });

  it('does not touch Insider when saving fails', async () => {
    mockUpdate.mockRejectedValue(new Error('network'));

    const mutation = await save(preferences);

    expect(mutation.isError).toBe(true);
    expect(trackerMock.setWhatsappOptin).not.toHaveBeenCalled();
  });
});
