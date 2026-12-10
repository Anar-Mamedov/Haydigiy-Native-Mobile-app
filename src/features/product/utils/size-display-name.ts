/**
 * Bir bedenin ekranda nasıl yazılacağı. Ürün detayı, liste kartı, paket ve favori
 * bedenleri aynı kuralla gösterilir; kural yalnızca burada tutulur.
 */

/** Beden adını oluşturan alanlar; ürün, liste ve paket bedenleri bu biçime uyar. */
export type SizeDisplayNameSource = {
  name: string;
  /** Ürüne özel beden etiketi (ör. 27 bedenine "S"); adın hemen yanına parantezle eklenir: "27(S)". */
  label?: string | null;
  /** Bedenin genel ikinci adı (`name_2`); boşlukla ve parantezle eklenir: "38 (M)". */
  name2?: string | null;
};

const sameText = (a: string, b: string) => a.toLocaleUpperCase('tr-TR') === b.toLocaleUpperCase('tr-TR');

/**
 * "27" + etiket "S" → "27(S)"; ikinci ad varsa "38 (M)". Adı tekrar eden etiket ya da
 * etiketi tekrar eden ikinci ad yazılmaz ("S(S)" ya da "27(S) (S)" oluşmaz).
 */
export function formatSizeDisplayName({ name, label, name2 }: SizeDisplayNameSource): string {
  const baseName = name?.trim() ?? '';
  const labelText = label?.trim() ?? '';
  const name2Text = name2?.trim() ?? '';

  const showLabel = labelText !== '' && !sameText(labelText, baseName);
  const showName2 = name2Text !== '' && !(showLabel && sameText(name2Text, labelText));

  return `${baseName}${showLabel ? `(${labelText})` : ''}${showName2 ? ` (${name2Text})` : ''}`;
}
