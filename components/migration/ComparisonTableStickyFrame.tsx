"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
  type UIEvent,
} from "react";
import {
  COMPARISON_TABLE_HEADER_HEIGHT_VAR,
  COMPARISON_TABLE_MIN_WIDTH_CLASS,
  SITE_HEADER_HEIGHT_VAR,
  publishElementHeightVar,
  stackedStickyTop,
} from "@/lib/stickyLayout";
import { createScrollLeftSynchronizer } from "@/lib/syncScrollLeft";

function syncPair(
  sync: (source: HTMLElement, targets: readonly HTMLElement[]) => void,
  source: HTMLElement | null,
  target: HTMLElement | null,
) {
  if (source && target) sync(source, [target]);
}

export function ComparisonTableStickyFrame({
  header,
  children,
}: {
  header: ReactNode;
  children: ReactNode;
}) {
  const stickyRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const sync = useMemo(() => createScrollLeftSynchronizer(), []);

  useLayoutEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;
    return publishElementHeightVar(sticky, COMPARISON_TABLE_HEADER_HEIGHT_VAR);
  }, []);

  const onHeaderScroll = (event: UIEvent<HTMLDivElement>) => {
    syncPair(sync, event.currentTarget, bodyScrollRef.current);
  };

  const onBodyScroll = (event: UIEvent<HTMLDivElement>) => {
    syncPair(sync, event.currentTarget, headerScrollRef.current);
  };

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-card">
      <div
        ref={stickyRef}
        data-comparison-table-header
        className="sticky z-[9] rounded-t-2xl bg-surface"
        style={{ top: stackedStickyTop(SITE_HEADER_HEIGHT_VAR) }}
      >
        <div
          ref={headerScrollRef}
          data-comparison-table-header-scroll
          className="comparison-table-header-scroll overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]"
          onScroll={onHeaderScroll}
        >
          <div className={COMPARISON_TABLE_MIN_WIDTH_CLASS}>{header}</div>
        </div>
      </div>
      <div
        ref={bodyScrollRef}
        data-comparison-table-body-scroll
        className="overflow-x-auto overscroll-x-contain rounded-b-2xl [-webkit-overflow-scrolling:touch]"
        onScroll={onBodyScroll}
      >
        <div className={COMPARISON_TABLE_MIN_WIDTH_CLASS}>{children}</div>
      </div>
    </div>
  );
}
