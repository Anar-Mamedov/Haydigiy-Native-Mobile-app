import { create } from 'zustand';

/**
 * "18 yaşından büyük müsünüz?" sorusuna verilen "Evet" cevabı (bellekte). Bilerek KALICI DEĞİL: uygulama
 * kapanana kadar her yetişkin ürününde yeniden sorulmaz, uygulama yeniden açılınca sorulur. "Hayır" cevabı
 * tutulmaz; kullanıcı aynı ürünü yeniden açarsa soru yine gelir.
 */
interface AgeVerificationState {
  isConfirmed: boolean;
  confirm: () => void;
}

export const useAgeVerificationStore = create<AgeVerificationState>((set) => ({
  isConfirmed: false,
  confirm: () => set({ isConfirmed: true }),
}));
