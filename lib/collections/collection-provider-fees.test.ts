import {
  quoteCollectionProviderProcessingFee,
  PAYSTACK_NGN_FIXED_FEE,
} from "./collection-provider-fees";

describe("quoteCollectionProviderProcessingFee", () => {
  it("applies Paystack international 3.9% + ₦100 for NGN when tier is international", () => {
    const quote = quoteCollectionProviderProcessingFee({
      provider: "paystack",
      contributionAmount: 10_000,
      currency: "NGN",
      paystackTier: "international",
    });
    expect(quote.fee).toBe(490);
    expect(quote.rateLabel).toBe(`3.9% + ₦${PAYSTACK_NGN_FIXED_FEE}`);
  });
});