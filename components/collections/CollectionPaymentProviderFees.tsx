"use client";

import {
  COLLECTION_PAYMENT_PROVIDER_LABELS,
  getCollectionProviderFeeSummary,
  type CollectionPaymentProvider,
} from "@/lib/collections/checkout-fees";
import { collectionBodySmall } from "@/lib/collections/ui";
import { getPaystackCollectionFeeRateLabel } from "@/lib/collections/collection-provider-fees";

interface CollectionPaymentProviderFeesListProps {
  currencyCode: string;
}

export function CollectionPaymentProviderFeesList({
  currencyCode,
}: CollectionPaymentProviderFeesListProps) {
  const paystackLines: { key: string; label: string }[] = [
    {
      key: "paystack-local",
      label: `Nigerian (local) cards — ${getPaystackCollectionFeeRateLabel("local")}`,
    },
    {
      key: "paystack-intl",
      label: `International cards on naira checkout — ${getPaystackCollectionFeeRateLabel("international")}`,
    },
  ];

  const paypalProvider: CollectionPaymentProvider = "paypal";

  return (
    <ul className="space-y-2 rounded-xl border border-[#E7E5E4] bg-[#FAFAF9] p-3">
      <li className={`${collectionBodySmall} text-[#57534E]`}>
        <strong className="font-semibold text-[#1C1917]">
          {COLLECTION_PAYMENT_PROVIDER_LABELS.paystack}
        </strong>
        <ul className="mt-1.5 space-y-1 pl-3">
          {paystackLines.map((line) => (
            <li key={line.key} className="list-disc">
              {line.label}
            </li>
          ))}
        </ul>
      </li>
      <li className={`${collectionBodySmall} text-[#57534E] flex gap-2`}>
        <span className="text-[#104109] font-semibold shrink-0">•</span>
        <span>
          <strong className="font-semibold text-[#1C1917]">
            {COLLECTION_PAYMENT_PROVIDER_LABELS.paypal}
          </strong>
          {" — "}
          {getCollectionProviderFeeSummary(paypalProvider, currencyCode)}
        </span>
      </li>
    </ul>
  );
}