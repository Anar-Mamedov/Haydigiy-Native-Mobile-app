import { useMutation, useQueryClient } from '@tanstack/react-query';
import { insiderTracker } from '@/features/insider/services/insider-tracker';
import { updateAnnouncementPreferencesDto } from '@/services/announcement-preferences.service';
import { AnnouncementPreferences } from '../types/announcement-preferences.types';
import { useAnnouncementPreferencesSessionKey } from './announcement-preferences.queries';
import { mapAnnouncementPreferences, toAnnouncementPreferencesPayload } from './announcement-preferences.mapper';

/**
 * Tercihleri kaydeder (`PUT /auth/preferences`). Backend kaydedilen değerleri
 * `data` içinde döndürür; dönmezse gönderilen değerler önbelleğe yazılır.
 * Kaydedilen WhatsApp izni Insider profiline de yazılır (`whatsapp_optin`).
 */
export function useUpdateAnnouncementPreferencesMutation() {
  const queryClient = useQueryClient();
  const { queryKey } = useAnnouncementPreferencesSessionKey();

  return useMutation({
    mutationFn: (preferences: AnnouncementPreferences) =>
      updateAnnouncementPreferencesDto(toAnnouncementPreferencesPayload(preferences)),
    // Aynı gövdeyi tekrar göndermek bir şey düzeltmez; hata kullanıcıya gösterilir.
    retry: false,
    onSuccess: (response, preferences) => {
      const saved = response.data ? mapAnnouncementPreferences(response.data) : preferences;
      queryClient.setQueryData<AnnouncementPreferences>(queryKey, saved);
      // `null`: backend WhatsApp tercihini tanımıyor, kaydedilmiş bir değer yok.
      if (saved.whatsapp !== null) insiderTracker.setWhatsappOptin(saved.whatsapp);
    },
  });
}
