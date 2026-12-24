"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ReportIssuePageContext } from "@/lib/reportIssue";

type ComparisonSlice = {
  fromPlanName: string;
  toPlanName: string;
  purchaseOptionLabel: string;
};

type ReportIssuePageValue = {
  context: ReportIssuePageContext;
  setComparison: (value: ComparisonSlice | null) => void;
  setFeatureName: (value: string | null) => void;
};

const ReportIssuePageState = createContext<ReportIssuePageValue | null>(null);

const pageUrlListeners = new Set<() => void>();
let historyPatched = false;

function notifyPageUrlListeners() {
  pageUrlListeners.forEach((listener) => listener());
}

function ensureHistoryPatched() {
  if (historyPatched || typeof window === "undefined") return;
  historyPatched = true;

  const originalPushState = window.history.pushState.bind(window.history);
  const originalReplaceState = window.history.replaceState.bind(window.history);

  window.history.pushState = (...args: Parameters<History["pushState"]>) => {
    originalPushState(...args);
    notifyPageUrlListeners();
  };
  window.history.replaceState = (
    ...args: Parameters<History["replaceState"]>
  ) => {
    originalReplaceState(...args);
    notifyPageUrlListeners();
  };
}

function subscribeToPageUrl(onStoreChange: () => void) {
  ensureHistoryPatched();
  pageUrlListeners.add(onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("hashchange", onStoreChange);
  return () => {
    pageUrlListeners.delete(onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("hashchange", onStoreChange);
  };
}

function getPageUrl() {
  return window.location.href;
}

function getServerPageUrl() {
  return "";
}

export function ReportIssuePageProvider({ children }: { children: ReactNode }) {
  const pageUrl = useSyncExternalStore(
    subscribeToPageUrl,
    getPageUrl,
    getServerPageUrl,
  );
  const [comparison, setComparison] = useState<ComparisonSlice | null>(null);
  const [featureName, setFeatureName] = useState<string | null>(null);

  const value = useMemo<ReportIssuePageValue>(
    () => ({
      context: {
        pageUrl,
        fromPlanName: comparison?.fromPlanName,
        toPlanName: comparison?.toPlanName,
        purchaseOptionLabel: comparison?.purchaseOptionLabel,
        featureName: featureName ?? undefined,
      },
      setComparison,
      setFeatureName,
    }),
    [pageUrl, comparison, featureName],
  );

  return (
    <ReportIssuePageState.Provider value={value}>
      {children}
    </ReportIssuePageState.Provider>
  );
}

export function useReportIssuePageContext(): ReportIssuePageContext {
  const value = useContext(ReportIssuePageState);
  return value?.context ?? { pageUrl: "" };
}

export function ReportIssueComparisonPublisher({
  fromPlanName,
  toPlanName,
  purchaseOptionLabel,
}: ComparisonSlice) {
  const setComparison = useContext(ReportIssuePageState)?.setComparison;

  useEffect(() => {
    if (!setComparison) return;
    setComparison({ fromPlanName, toPlanName, purchaseOptionLabel });
    return () => setComparison(null);
  }, [setComparison, fromPlanName, toPlanName, purchaseOptionLabel]);

  return null;
}

export function ReportIssueFeaturePublisher({
  featureName,
}: {
  featureName: string | null;
}) {
  const setFeatureName = useContext(ReportIssuePageState)?.setFeatureName;

  useEffect(() => {
    if (!setFeatureName) return;
    setFeatureName(featureName);
    return () => setFeatureName(null);
  }, [setFeatureName, featureName]);

  return null;
}
