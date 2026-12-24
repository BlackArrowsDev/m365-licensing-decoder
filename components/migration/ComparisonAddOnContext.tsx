"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PurchaseOption } from "@/lib/pricingDisplay";

interface ComparisonAddOnState {
  option: PurchaseOption;
  setOption: (option: PurchaseOption) => void;
  enabledAddOnIds: string[];
  toggleAddOn: (addOnId: string) => void;
}

const ComparisonAddOnContext = createContext<ComparisonAddOnState | null>(null);

export function ComparisonAddOnProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [option, setOption] = useState<PurchaseOption>("annual-upfront");
  const [enabledAddOnIds, setEnabledAddOnIds] = useState<string[]>([]);

  const value = useMemo(
    () => ({
      option,
      setOption,
      enabledAddOnIds,
      toggleAddOn: (addOnId: string) => {
        setEnabledAddOnIds((current) =>
          current.includes(addOnId)
            ? current.filter((id) => id !== addOnId)
            : [...current, addOnId],
        );
      },
    }),
    [enabledAddOnIds, option],
  );

  return (
    <ComparisonAddOnContext.Provider value={value}>
      {children}
    </ComparisonAddOnContext.Provider>
  );
}

export function useComparisonAddOns(): ComparisonAddOnState | null {
  return useContext(ComparisonAddOnContext);
}
