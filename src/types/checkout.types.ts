/**
 * Domain models for the checkout / payment screen. These are the camelCase shapes
 * the UI consumes; the `features/checkout/api` mappers convert the snake_case
 * backend DTOs into them. Mirrors the web `MobilePayment` data, minus PayTR.
 */

export type CouponDiscountType = 'percentage' | 'fixed' | 'free_shipping';

/** A payment option from `GET /payment-types` (credit_card, kapida_odeme, …). */
export type PaymentMethod = {
  id: number;
  name: string;
  slug: string;
  commissionRate: number;
  serviceFee: number;
  sortOrder: number;
  description: string | null;
  /** Orders at/above this total may only pay by card; null means no cap. */
  maxOrderTotal: number | null;
};

/** The payment-method list plus the note shown when cash on delivery is closed for the customer. */
export type PaymentOptions = {
  methods: PaymentMethod[];
  codRestrictionMessage: string | null;
};

/** A shipping option from `GET /cargo-companies(/available)`. */
export type CargoCompany = {
  id: number;
  name: string;
  logo: string;
  /** Parsed numeric price (the backend returns it as a string). */
  price: number;
  sortOrder: number;
  /** Delivers to city/district centers; `null` means unknown and is not shown at all. */
  toCityDistrict: boolean | null;
  /** Delivers to villages/rural areas; `null` means unknown and is not shown at all. */
  toVillageRural: boolean | null;
};

/** A single installment plan row from the İyzico BIN/installment rate lookup. */
export type InstallmentPlan = {
  installment: number;
  ratio: number;
  total: number;
  perMonth: number;
  /**
   * The plan costs no more than the single-payment total (no interest), shown as
   * "Peşin Fiyatına". Derived from the backend's totals, not from the installment
   * count, so it follows the backend's 2–3 installment campaign automatically.
   */
  isInterestFree: boolean;
};

/** A coupon that has been validated and applied to the order. */
export type AppliedCoupon = {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  discount: number;
  isFreeShipping: boolean;
  isCombinable?: boolean;
};

/**
 * API-authoritative monetary snapshot returned by `POST /order/token`.
 * Checkout UI and payment routing consume this model without recalculating it.
 */
export type OrderTokenSummary = {
  subtotal: number;
  userDiscount: number;
  campaignDiscount: number;
  couponDiscount: number;
  cargoPrice: number;
  serviceFee: number;
  commissionRate: number;
  commission: number;
  installmentCount: number;
  installmentFee: number;
  totalPrice: number;
  isFreeShippingCoupon: boolean;
};

/** A saved address enriched with the location IDs checkout needs (cargo + Garanti). */
export type CheckoutAddress = {
  id: number;
  title: string;
  name: string;
  surname: string;
  email: string | null;
  phone: string;
  addressLine: string;
  zipCode: string;
  cityId: number;
  cityName: string;
  districtId: number;
  districtName: string;
  neighbourhoodId: number;
  neighbourhoodName: string;
  /** The user's default delivery address (web `is_default === 1`). */
  isDefault: boolean;
  /** The user's default invoice/billing address (web `is_invoice === 1`). */
  isInvoice: boolean;
};

/** Raw card field values held only in memory while the card form is open. */
export type CardFormValues = {
  number: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  owner: string;
};

/** Garanti 3D Secure form fields returned by `/payment-router` for the WebView form. */
export type GarantiFormData = {
  gatewayUrl: string;
  orderId: string;
  amount: string;
  currency: string;
  type: string;
  hashedData: string;
  terminalId: string;
  merchantId: string;
  provUserId: string;
  storeKey: string;
  successUrl: string;
  errorUrl: string;
  customerIpAddress: string;
  mode: string;
  apiVersion: string;
  installmentCount: number;
};

/**
 * İyzico's 3D Secure hand-off: HTML to render, or a payment page to open. Returned by
 * the installment initialize call and by `/payment-router` for Enpara single payments.
 */
export type Iyzico3dsHandoff =
  | { kind: 'iyzico-html'; html: string }
  | { kind: 'url'; url: string };

/**
 * A bank form the app posts the card to by itself, so the card never reaches our
 * backend. `fields` carries the bank's session data; the card fields are added on
 * the device.
 */
export type DirectPostForm = {
  url: string;
  fields: Record<string, string>;
};

/** A 3D Secure hand-off the screen renders in the payment WebView. */
export type ThreeDSPayload =
  | { kind: 'garanti-form' | 'direct-post-form'; html: string }
  | Iyzico3dsHandoff;

/** Minimal order summary shown on the success / pending screens. */
export type OrderDetails = {
  orderId?: string;
  orderNo: string;
  totalPrice: number;
};
