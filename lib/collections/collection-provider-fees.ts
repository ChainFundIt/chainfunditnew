export type CollectionPaymentProvider = "paystack" | "paypal";

export type PaystackCollectionFeeTier = "local" | "international";

export interface CollectionProviderFeeQuote {
  percent: number;
  fixedAmount: number;
  fee: number;
  /** Human-readable rate, e.g. "1.5% + ₦100" */
  rateLabel: string;
  paystackTier?: PaystackCollectionFeeTier;
}

/** Paystack: local NGN card transactions on NGN checkout */
export const PAYSTACK_LOCAL_NGN_PERCENT = 1.5;
export const PAYSTACK_INTERNATIONAL_PERCENT = 3.9;
export const PAYSTACK_NGN_FIXED_FEE = 100;

/** PayPal standard consumer card pricing (per currency) — see app/pricing transaction fees */
const PAYPAL_CHECKOUT_FEES: Record<
  string,
  { percent: number; fixed: number }
> = {
  USD: { percent: 2.9, fixed: 0.3 },
  GBP: { percent: 2.9, fixed: 0.25 },
  EUR: { percent: 2.9, fixed: 0.3 },
  CAD: { percent: 2.9, fixed: 0.3 },
  AUD: { percent: 2.9, fixed: 0.3 },
};

const PAYPAL_DEFAULT = { percent: 2.9, fixed: 0.3 };

export function resolvePaystackCollectionFeeTier(
  currency: string
): PaystackCollectionFeeTier {
  return currency.toUpperCase() === "NGN" ? "local" : "international";
}

function roundMoney(amount: number, currency: string): number {
  if (currency.toUpperCase() === "NGN") {
    return Math.round(amount);
  }
  return Math.round(amount * 100) / 100;
}

function formatFixedForLabel(amount: number, currency: string): string {
  const code = currency.toUpperCase();
  if (code === "NGN") return `₦${amount}`;
  if (code === "GBP") return `£${amount}`;
  if (code === "USD") return `$${amount}`;
  if (code === "EUR") return `€${amount}`;
  return `${code} ${amount}`;
}

export function getPaystackCollectionFeeRateLabel(
  tier: PaystackCollectionFeeTier
): string {
  const pct =
    tier === "local"
      ? PAYSTACK_LOCAL_NGN_PERCENT
      : PAYSTACK_INTERNATIONAL_PERCENT;
  return `${pct}% + ₦${PAYSTACK_NGN_FIXED_FEE}`;
}

export function getPayPalCollectionFeeRateLabel(currency: string): string {
  const { percent, fixed } =
    PAYPAL_CHECKOUT_FEES[currency.toUpperCase()] ?? PAYPAL_DEFAULT;
  return `${percent}% + ${formatFixedForLabel(fixed, currency)}`;
}

export function getCollectionProviderFeeRateLabel(
  provider: CollectionPaymentProvider,
  currency: string,
  paystackTier?: PaystackCollectionFeeTier
): string {
  if (provider === "paystack") {
    const tier = paystackTier ?? resolvePaystackCollectionFeeTier(currency);
    return getPaystackCollectionFeeRateLabel(tier);
  }
  return getPayPalCollectionFeeRateLabel(currency);
}

/**
 * Processing fee added at checkout: percent of contribution + fixed (when applicable).
 */
export function quoteCollectionProviderProcessingFee(params: {
  provider: CollectionPaymentProvider;
  contributionAmount: number;
  currency: string;
  paystackTier?: PaystackCollectionFeeTier;
}): CollectionProviderFeeQuote {
  const contribution = Number.isFinite(params.contributionAmount)
    ? Math.max(params.contributionAmount, 0)
    : 0;
  const currency = params.currency.toUpperCase();

  if (params.provider === "paystack") {
    const tier =
      params.paystackTier ?? resolvePaystackCollectionFeeTier(currency);
    const percent =
      tier === "local"
        ? PAYSTACK_LOCAL_NGN_PERCENT
        : PAYSTACK_INTERNATIONAL_PERCENT;
    const fixedAmount = currency === "NGN" ? PAYSTACK_NGN_FIXED_FEE : 0;
    const variable = (contribution * percent) / 100;
    const fee = roundMoney(variable + fixedAmount, currency);

    return {
      percent,
      fixedAmount,
      fee,
      rateLabel: getPaystackCollectionFeeRateLabel(tier),
      paystackTier: tier,
    };
  }

  const { percent, fixed } =
    PAYPAL_CHECKOUT_FEES[currency] ?? PAYPAL_DEFAULT;
  const fee = roundMoney(
    (contribution * percent) / 100 + fixed,
    currency
  );

  return {
    percent,
    fixedAmount: fixed,
    fee,
    rateLabel: getPayPalCollectionFeeRateLabel(currency),
  };
}

export function formatCollectionProviderFeeExplanation(params: {
  provider: CollectionPaymentProvider;
  contributionAmount: number;
  quote: CollectionProviderFeeQuote;
  formatMoney: (amount: number) => string;
}): string {
  const name = params.provider === "paystack" ? "Paystack" : "PayPal";
  if (params.contributionAmount <= 0) {
    return `${name} — ${params.quote.rateLabel} on your contribution`;
  }

  const { percent, fixedAmount, fee } = params.quote;
  const variable = (params.contributionAmount * percent) / 100;

  if (fixedAmount > 0) {
    return `${name}: ${params.formatMoney(params.contributionAmount)} × ${percent}% + ${params.formatMoney(fixedAmount)} = ${params.formatMoney(fee)}`;
  }

  if (Math.abs(variable - fee) < 0.01) {
    return `${name}: ${params.formatMoney(params.contributionAmount)} × ${percent}% = ${params.formatMoney(fee)}`;
  }

  return `${name} — ${params.quote.rateLabel} = ${params.formatMoney(fee)}`;
}