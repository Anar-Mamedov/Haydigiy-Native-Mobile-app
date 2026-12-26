import { CardFormValues, DirectPostForm } from '@/types/checkout.types';
import { buildAutoSubmitFormHtml } from './build-auto-submit-form-html';

function toFourDigitYear(year: string): string {
  return year.length === 2 ? `20${year}` : year;
}

/**
 * The page that posts the card from the device to the bank (`directPost`), mirroring
 * the web `submitDirectPost`. The card exists only in this in-memory HTML; our
 * backend sees no more than the first 8 digits.
 */
export function buildDirectPostFormHtml(form: DirectPostForm, card: CardFormValues): string {
  return buildAutoSubmitFormHtml(form.url, [
    ['cardOwner', card.owner.trim()],
    ['pan', card.number.replace(/\D/g, '')],
    ['expiryMonth', card.expiryMonth.padStart(2, '0')],
    ['expiryYear', toFourDigitYear(card.expiryYear)],
    ['cvv', card.cvv],
    ...Object.entries(form.fields),
  ]);
}
