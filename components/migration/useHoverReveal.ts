"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Pause before a hover popup opens, so a passing pointer does not reveal it. */
export const HOVER_REVEAL_DELAY_MS = 300;
const HIDE_GRACE_MS = 80;

export const HOVER_REVEAL_FADE_CLASS = "hover-reveal-fade";

export function useHoverReveal() {
  const [visible, setVisible] = useState(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearShow = () => {
    if (!showTimer.current) return;
    clearTimeout(showTimer.current);
    showTimer.current = null;
  };

  const scheduleReveal = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    clearShow();
    showTimer.current = setTimeout(() => setVisible(true), HOVER_REVEAL_DELAY_MS);
  }, []);

  const revealNow = useCallback(() => {
    clearShow();
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setVisible(true);
  }, []);

  const scheduleHide = useCallback(() => {
    clearShow();
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setVisible(false), HIDE_GRACE_MS);
  }, []);

  useEffect(
    () => () => {
      clearShow();
      if (hideTimer.current) clearTimeout(hideTimer.current);
    },
    [],
  );

  return { visible, scheduleReveal, revealNow, scheduleHide, setVisible };
}
