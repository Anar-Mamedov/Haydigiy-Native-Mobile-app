/** "Son güncelleme" biçimi, web ile aynı: 18.11.2026 (İstanbul saatine göre gün). */
export function formatLegalUpdatedAt(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  // Hermes'te Intl saat dilimi desteğine güvenmemek için gün İstanbul ofsetiyle (UTC+3, yaz saati yok) hesaplanır
  const istanbul = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  const day = String(istanbul.getUTCDate()).padStart(2, '0');
  const month = String(istanbul.getUTCMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${istanbul.getUTCFullYear()}`;
}
