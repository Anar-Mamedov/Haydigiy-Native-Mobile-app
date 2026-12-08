/**
 * Çözüm ve memnuniyet kartlarının yazıları. Kartlar Asistan ekranının dışında (iade/iptal sonucu) da
 * çizildiği için `/config` yüklenmeden çalışmalı; sorular backend brifindeki cümlelerin aynısıdır.
 * Web karşılığı: frontend `src/lib/assistant/assistantResolutionTexts.ts` (iki istemcide aynı cümleler).
 */
export const RESOLUTION_TEXTS = {
  question: 'Sorunun çözüldü mü?',
  yes: 'Evet',
  no: 'Hayır',
  answerThanks: 'Teşekkürler, yanıtınızı aldık.',
  answerConflict: 'Bu soruya daha önce yanıt verdiniz.',
  sendFailed: 'Gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin.',
  ratingTitle: 'Haydi Asistan’dan memnun kaldınız mı?',
  starLabels: ['Çok kötü', 'Kötü', 'Orta', 'İyi', 'Çok iyi'],
  chooseStars: 'Lütfen 1 ile 5 arasında bir puan seçin.',
  commentLabel: 'Yorumunuz (isteğe bağlı)',
  commentPlaceholder: 'Deneyiminizi kısaca yazabilirsiniz',
  submit: 'Gönder',
  sending: 'Gönderiliyor…',
  ratingThanks: 'Değerlendirmeniz için teşekkürler.',
  ratingConflict: 'Bu oturum için daha önce bir değerlendirme kaydedildi.',
  close: 'Değerlendirmeyi kapat',
  closed: 'Değerlendirme kapatıldı.',
} as const;

/** "4 yıldız, İyi": ekran okuyucunun her yıldız için okuyacağı ad. */
export const starLabel = (stars: number): string =>
  `${stars} yıldız, ${RESOLUTION_TEXTS.starLabels[stars - 1] ?? ''}`;
