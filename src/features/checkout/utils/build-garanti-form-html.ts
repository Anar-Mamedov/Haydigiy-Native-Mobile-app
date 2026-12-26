import { CardFormValues, GarantiFormData } from '@/types/checkout.types';
import { buildAutoSubmitFormHtml } from './build-auto-submit-form-html';

/**
 * Builds a self-submitting HTML page that POSTs the Garanti 3D Secure form to the
 * bank gateway. Loaded in the payment WebView (`source={{ html }}`), it mirrors the
 * web `createAndSubmitGarantiForm`: the bank then redirects through the callback
 * chain to `/odeme-basarili` or `/odeme-basarisiz`, which the WebView intercepts.
 */
export function buildGarantiFormHtml(
  garanti: GarantiFormData,
  card: CardFormValues,
  customerEmail: string | null,
  clientIp: string,
): string {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const cardNumber = card.number.replace(/\s/g, '');
  const expiryYear = card.expiryYear.length === 4 ? card.expiryYear.slice(-2) : card.expiryYear;
  const installment = garanti.installmentCount > 1 ? String(garanti.installmentCount) : '';

  const fields: [string, string | number][] = [
    ['mode', garanti.mode],
    ['apiversion', garanti.apiVersion],
    ['secure3dsecuritylevel', '3D_PAY'],
    ['lang', 'tr'],
    ['terminalid', garanti.terminalId],
    ['terminalmerchantid', garanti.merchantId],
    ['terminaluserid', 'GARANTI'],
    ['terminalprovuserid', garanti.provUserId],
    ['orderid', garanti.orderId],
    ['txntype', garanti.type],
    ['txnamount', garanti.amount],
    ['txncurrencycode', garanti.currency],
    ['txninstallmentcount', installment],
    ['txntimestamp', timestamp],
    ['refreshtime', '1'],
    ['secure3dhash', garanti.hashedData],
    ['successurl', garanti.successUrl],
    ['errorurl', garanti.errorUrl],
    ['customeripaddress', clientIp],
    ['customeremailaddress', customerEmail || 'siparis@haydigiy.com'],
    ['companyname', 'HaydiGiy'],
    ['cardholdername', card.owner],
    ['cardnumber', cardNumber],
    ['cardexpiredatemonth', card.expiryMonth.padStart(2, '0')],
    ['cardexpiredateyear', expiryYear],
    ['cardcvv2', card.cvv],
  ];

  return buildAutoSubmitFormHtml(garanti.gatewayUrl, fields);
}
