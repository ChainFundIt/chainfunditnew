# ChainFundIt Collections — how checkout fees work

**Plain-language summary · December 2026**  
You can copy this entire document into email, Slack, or a brief.

---

## What the contributor pays

Checkout has three parts:

1. **Contribution** — The amount they choose for the organiser’s collection. This **always goes to the collection in full** (we do not reduce it on the collection page).

2. **Payment provider fee** — A small processing fee based on **which payment method they pick** (Paystack or PayPal). It is calculated as a **percentage of the contribution only** — not on the ChainFundIt support amount.

3. **Support ChainFundIt** (optional) — If they choose **Yes**, they enter a **custom amount** they want to add for ChainFundIt. If they choose **Not this time**, this line is **0**.

**Total to pay = contribution + payment provider fee + Support ChainFundIt (if any).**

---

## How each payment provider calculates the fee

Checkout uses each provider’s published processing rates so contributors see the full total before they pay:

**payment provider fee = (contribution × percent) + fixed fee** (when applicable)

| Provider | Rate | Typical use |
|----------|------|-------------|
| **Paystack (local, NGN)** | **1.5% + ₦100** | Nigerian cards on naira checkout |
| **Paystack (international, NGN)** | **3.9% + ₦100** | International cards on naira checkout |
| **PayPal** | **2.9% + fixed** (e.g. **£0.25** GBP, **$0.30** USD) | PayPal checkout in that currency |

NGN Paystack checkouts default to the **local** rate at checkout; international cards may differ at settlement. The rate updates when the contributor changes payment method.

**Rounding**

- **NGN:** provider fee is rounded to the nearest whole naira.
- **Other currencies (e.g. GBP, USD):** provider fee is rounded to two decimal places.

---

## Examples

### PayPal — £100 contribution, no ChainFundIt support

- Contribution: £100.00  
- Payment provider fee (2.9% + £0.25): **£3.15**  
- Support ChainFundIt: **£0.00**  
- **Total to pay: £103.15**  
- **Amount credited to the collection: £100.00**

### PayPal — £100 contribution, £2.50 support

- Contribution: £100.00  
- Payment provider fee: **£3.15**  
- Support ChainFundIt: **£2.50**  
- **Total to pay: £105.65**  
- **Amount credited to the collection: £100.00** (support does not reduce the pot)

### Paystack (local) — ₦10,000 contribution, ₦500 support

- Contribution: ₦10,000  
- Payment provider fee (1.5% + ₦100): **₦250**  
- Support ChainFundIt: **₦500**  
- **Total to pay: ₦10,750**  
- **Amount credited to the collection: ₦10,000**

---

## Support ChainFundIt (Yes / Not this time)

- **Default at checkout:** Yes (contributor can switch to Not this time).  
- If **Yes:** they must enter a **positive** support amount; it is added on top of contribution and provider fee.  
- If **Not this time:** support amount is zero; they pay **contribution + provider fee only**.

Support is a **fixed amount the contributor types in**, not a percentage of the contribution.

---

## What organisers and contributors should know

- The **organiser’s collection total** increases by the **contribution amount only** after a successful payment — not by the provider fee or ChainFundIt support.  
- Provider fees cover card processing via Paystack or PayPal.  
- ChainFundIt support is voluntary and goes to running the platform; it is shown clearly on the receipt-style breakdown before payment.

---

## Notes for internal / product readers

- Rates are defined in `lib/collections/collection-provider-fees.ts` to match published Paystack/PayPal pricing at checkout; Paystack may still differ slightly for international cards until card type is detected.  
- This model applies to **Collections** checkout. Campaign flows may use different fee rules.

---

*Questions about a specific collection or payment should go through ChainFundIt support with the contribution reference or email used at checkout.*