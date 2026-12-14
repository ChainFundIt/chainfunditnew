import { calculateCollectionCheckoutFees } from "./checkout-fees";

describe("calculateCollectionCheckoutFees", () => {
  it("uses Paystack local NGN rate (1.5% + ₦100) on contribution", () => {
    const fees = calculateCollectionCheckoutFees({
      contributionAmount: 4000,
      currency: "NGN",
      paymentMethod: "paystack",
      supportChainfundit: false,
    });
    expect(fees.providerFee).toBe(160);
    expect(fees.providerFeeRateLabel).toBe("1.5% + ₦100");
    expect(fees.totalCharged).toBe(4160);
  });

  it("uses PayPal rate for GBP (2.9% + £0.25)", () => {
    const fees = calculateCollectionCheckoutFees({
      contributionAmount: 100,
      currency: "GBP",
      paymentMethod: "paypal",
      supportChainfundit: true,
      chainfunditSupportAmount: 2.5,
    });
    expect(fees.providerFee).toBe(3.15);
    expect(fees.platformFee).toBe(2.5);
    expect(fees.totalCharged).toBe(105.65);
    expect(fees.providerFeeRateLabel).toContain("2.9%");
  });

  it("uses Paystack international rate on non-NGN Paystack currency", () => {
    const fees = calculateCollectionCheckoutFees({
      contributionAmount: 100,
      currency: "USD",
      paymentMethod: "paystack",
      supportChainfundit: false,
    });
    expect(fees.providerFee).toBe(3.9);
    expect(fees.paystackFeeTier).toBe("international");
  });

  it("charges provider fee only when not supporting", () => {
    const fees = calculateCollectionCheckoutFees({
      contributionAmount: 100,
      currency: "GBP",
      paymentMethod: "paypal",
      supportChainfundit: false,
      chainfunditSupportAmount: 5,
    });
    expect(fees.platformFee).toBe(0);
    expect(fees.totalCharged).toBe(103.15);
  });
});