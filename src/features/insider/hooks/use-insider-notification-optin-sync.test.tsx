import { createElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useUpdateAnnouncementPreferencesMutation } from '@/features/announcement-preferences/api/announcement-preferences.mutations';
import { useAuthStore } from '@/features/auth/store/use-auth-store';
import {
  getAnnouncementPreferencesDto,
  updateAnnouncementPreferencesDto,
} from '@/services/announcement-preferences.service';
import { User } from '@/types/auth.types';
import { insiderTracker } from '../services/insider-tracker';
import { useInsiderNotificationOptinSync } from './use-insider-notification-optin-sync';

jest.mock('@/services/announcement-preferences.service', () => ({
  getAnnouncementPreferencesDto: jest.fn(),
  updateAnnouncementPreferencesDto: jest.fn(),
}));

jest.mock('@/services/auth.service', () => ({ logoutApi: jest.fn().mockResolvedValue(undefined) }));

jest.mock('@/features/analytics/services/analytics-dispatcher', () => ({
  analytics: { identify: jest.fn(), reset: jest.fn(), track: jest.fn() },
}));

jest.mock('../services/insider-tracker', () => ({
  insiderTracker: {
    clearUser: jest.fn(),
    identifyUser: jest.fn(),
    setNotificationOptins: jest.fn(),
    trackUserLogin: jest.fn(),
    trackUserLogout: jest.fn(),
  },
}));

const mockGet = getAnnouncementPreferencesDto as jest.Mock;
const mockUpdate = updateAnnouncementPreferencesDto as jest.Mock;
const identifyUser = insiderTracker.identifyUser as jest.Mock;
const setNotificationOptins = insiderTracker.setNotificationOptins as jest.Mock;

const user: User = { id: '8', email: 'a@example.com', name: 'Anar' };
const otherUser: User = { id: '9', email: 'b@example.com', name: 'Ayşe' };

let queryClient: QueryClient;

function renderSync() {
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);

  return renderHook(
    () => {
      useInsiderNotificationOptinSync();
      return useUpdateAnnouncementPreferencesMutation();
    },
    { wrapper },
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  // `gcTime: Infinity`: önbellek temizleme zamanlayıcısı testten sonra Jest'i açık tutmasın.
  queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity, retry: false }, mutations: { gcTime: Infinity } },
  });
  useAuthStore.setState({ isLoading: false, user: null });
  mockGet.mockResolvedValue({ notify_email: false, notify_sms: true, notify_call: true, notify_whatsapp: true });
});

afterEach(() => {
  queryClient.clear();
});

/** Regresyon (HMA-88): uygulama e-posta ve SMS iznini hiç, WhatsApp iznini yalnız kaydederken gönderiyordu. */
describe('useInsiderNotificationOptinSync', () => {
  it('sends all three choices of a restored session on app start', async () => {
    useAuthStore.setState({ user });

    renderSync();

    await waitFor(() =>
      expect(setNotificationOptins).toHaveBeenCalledWith({ email: false, sms: true, whatsapp: true }),
    );
    expect(setNotificationOptins).toHaveBeenCalledTimes(1);
  });

  it('sends nothing for guests', async () => {
    renderSync();
    await act(async () => undefined);

    expect(mockGet).not.toHaveBeenCalled();
    expect(setNotificationOptins).not.toHaveBeenCalled();
  });

  it('sends the choices after the user is identified on login', async () => {
    renderSync();

    await act(() => useAuthStore.getState().login('token', user));

    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalledTimes(1));
    expect(identifyUser.mock.invocationCallOrder[0]).toBeLessThan(
      setNotificationOptins.mock.invocationCallOrder[0],
    );
  });

  // Önbellek doluyken izinler ağ beklemeden gider; yine de kimlikten önce gidip anonim profile düşmemeli.
  it('identifies first even when the choices are already cached', async () => {
    useAuthStore.setState({ user });
    renderSync();
    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalledTimes(1));
    await act(() => useAuthStore.getState().logout());
    setNotificationOptins.mockClear();
    identifyUser.mockClear();

    await act(() => useAuthStore.getState().login('token', user));

    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalled());
    expect(identifyUser.mock.invocationCallOrder[0]).toBeLessThan(
      setNotificationOptins.mock.invocationCallOrder[0],
    );
  });

  it('sends the newly saved choices', async () => {
    useAuthStore.setState({ user });
    const { result } = renderSync();
    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalledTimes(1));
    mockUpdate.mockResolvedValue({
      data: { notify_email: true, notify_sms: false, notify_call: true, notify_whatsapp: false },
    });

    await act(() =>
      result.current.mutateAsync({ email: true, sms: false, phone: true, whatsapp: false }),
    );

    await waitFor(() =>
      expect(setNotificationOptins).toHaveBeenLastCalledWith({ email: true, sms: false, whatsapp: false }),
    );
    expect(setNotificationOptins).toHaveBeenCalledTimes(2);
  });

  it('sends nothing new when saving fails', async () => {
    useAuthStore.setState({ user });
    const { result } = renderSync();
    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalledTimes(1));
    mockUpdate.mockRejectedValue(new Error('network'));

    await act(async () => {
      await expect(
        result.current.mutateAsync({ email: true, sms: false, phone: true, whatsapp: false }),
      ).rejects.toThrow('network');
    });

    expect(setNotificationOptins).toHaveBeenCalledTimes(1);
  });

  it('never writes one account\'s choices to the next account', async () => {
    useAuthStore.setState({ user });
    renderSync();
    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalledTimes(1));

    await act(() => useAuthStore.getState().logout());
    mockGet.mockResolvedValue({ notify_email: true, notify_sms: false, notify_call: false, notify_whatsapp: false });
    await act(() => useAuthStore.getState().login('token', otherUser));

    await waitFor(() => expect(setNotificationOptins).toHaveBeenCalledTimes(2));
    expect(setNotificationOptins).toHaveBeenLastCalledWith({ email: true, sms: false, whatsapp: false });
  });

  it('sends nothing when the choices cannot be read', async () => {
    mockGet.mockRejectedValue(new Error('network'));
    useAuthStore.setState({ user });

    renderSync();
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
    await act(async () => undefined);

    expect(setNotificationOptins).not.toHaveBeenCalled();
  });
});
