"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { APP_DISPLAY_NAME } from "@/lib/appBrand";
import { HOME_HREF } from "@/lib/routes";
import {
  SITE_HEADER_CONDENSE_SCROLL_Y,
  SITE_HEADER_HEIGHT_VAR,
  publishElementHeightVar,
} from "@/lib/stickyLayout";

export function ComparisonSiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const [condensed, setCondensed] = useState(false);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return publishElementHeightVar(header, SITE_HEADER_HEIGHT_VAR);
  }, []);

  useLayoutEffect(() => {
    const update = () => {
      setCondensed(window.scrollY >= SITE_HEADER_CONDENSE_SCROLL_Y);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      ref={headerRef}
      data-condensed={condensed ? "true" : undefined}
      className="sticky top-0 z-10 border-b border-[var(--sign-border)] bg-sign-bg text-sign-fg"
    >
      {/*
        Sign-band colors and rule, inlined. SignBand's fixed padding and
        always-visible subtitle would fight this header's scroll compaction.
      */}
      <div
        data-sign-rule
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[6px] h-[var(--sign-rule-height)] bg-sign-fg"
      />
      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 motion-safe:transition-[padding] motion-safe:duration-200 ${
          condensed ? "py-2" : "py-6"
        }`}
      >
        <Link
          href={HOME_HREF}
          aria-label="Home"
          className="block rounded-lg outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sign-bg"
        >
          <h1
            className={`brand-display text-sign-fg motion-safe:transition-[font-size] motion-safe:duration-200 ${
              condensed
                ? "text-base sm:text-lg"
                : "text-xl sm:text-2xl"
            }`}
          >
            {APP_DISPLAY_NAME}
          </h1>
          <div
            className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-200 ${
              condensed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
            }`}
          >
            <div className="overflow-hidden">
              <p className="mt-1 text-sm text-sign-muted sm:text-base">
                Microsoft 365 licensing, decoded
              </p>
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
}
