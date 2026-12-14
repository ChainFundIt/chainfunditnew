import {
  formatCollectionProviderFeeExplanation,
  getCollectionProviderFeeRateLabel,
  quoteCollectionProviderProcessingFee,
  type CollectionPaymentProvider,
  type PaystackCollectionFeeTier,
} from "@/lib/collections/collection-provider-fees";

export type { CollectionPaymentProvider, PaystackCollectionFeeTier };

export const COLLECTION_PAYMENT_PROVIDER_LABELS: Record<
  CollectionPaymentProvider,
  string
> = {
  paystack: "Paystack",
  paypal: "PayPal",
};

/** Short label for UI (e.g. payment method list). */
export function getCollectionProviderFeeSummary(
  provider: CollectionPaymentProvider,
  currency: string,
  paystackTier?: PaystackCollectionFeeTier
): string {
  const name = COLLECTION_PAYMENT_PROVIDER_LABELS[provider];
  const rate = getCollectionProviderFeeRateLabel(
    provider,
    currency,
    paystackTier
  );
  return `${name}: ${rate}`;
}

/** Line under the provider fee in the payment breakdown. */
export function getCollectionProviderFeeExplanation(params: {
  provider: CollectionPaymentProvider;
  contributionAmount: number;
  providerFeePercent: number;
  providerFeeFixed: number;
  providerFee: number;
  providerFeeRateLabel: string;
  formatMoney: (amount: number) => string;
}): string {
  return formatCollectionProviderFeeExplanation({
    provider: params.provider,
    contributionAmount: params.contributionAmount,
    quote: {
      percent: params.providerFeePercent,
      fixedAmount: params.providerFeeFixed,
      fee: params.providerFee,
      rateLabel: params.providerFeeRateLabel,
    },
    formatMoney: params.formatMoney,
  });
}

function roundMoney(amount: number, currency: string): number {
  if (currency === "NGN") {
    return Math.round(amount);
  }
  return Math.round(amount * 100) / 100;
}

export interface CollectionCheckoutFees {
  contributionAmount: number;
  providerFeePercent: number;
  providerFeeFixed: number;
  providerFeeRateLabel: string;
  providerFee: number;
  platformFee: number;
  surchargeAmount: number;
  totalCharged: number;
  supportChainfundit: boolean;
  currency: string;
  paystackFeeTier?: PaystackCollectionFeeTier;
}

/**
 * Everyone pays contribution + payment provider fee (provider’s published rate).
 * Optional ChainFundIt support is a custom fixed amount added on top.
 */
export function calculateCollectionCheckoutFees(params: {
  contributionAmount: number;
  currency: string;
  paymentMethod: CollectionPaymentProvider;
  supportChainfundit: boolean;
  chainfunditSupportAmount?: number;
  paystackFeeTier?: PaystackCollectionFeeTier;
}): CollectionCheckoutFees {
  const contribution = Number.isFinite(params.contributionAmount)
    ? Math.max(params.contributionAmount, 0)
    : 0;

  const providerQuote = quoteCollectionProviderProcessingFee({
    provider: params.paymentMethod,
    contributionAmount: contribution,
    currency: params.currency,
    paystackTier: params.paystackFeeTier,
  });

  let platformFee = 0;
  if (params.supportChainfundit) {
    const supportRaw = params.chainfunditSupportAmount ?? 0;
    const supportAmount = Number.isFinite(supportRaw)
      ? Math.max(supportRaw, 0)
      : 0;
    platformFee = roundMoney(supportAmount, params.currency);
  }

  const providerFee = providerQuote.fee;
  const surchargeAmount = roundMoney(providerFee + platformFee, params.currency);

  const totalCharged = roundMoney(
    contribution + surchargeAmount,
    params.currency
  );

  return {
    contributionAmount: contribution,
    providerFeePercent: providerQuote.percent,
    providerFeeFixed: providerQuote.fixedAmount,
    providerFeeRateLabel: providerQuote.rateLabel,
    providerFee,
    platformFee,
    surchargeAmount,
    totalCharged,
    supportChainfundit: params.supportChainfundit,
    currency: params.currency,
    paystackFeeTier: providerQuote.paystackTier,
  };
}