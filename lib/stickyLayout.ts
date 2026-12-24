/**
 * Stacked sticky offsets for the comparison page.
 *
 * Site header and table column header pin to the document scrollport. Their
 * rendered heights are published as CSS variables so `top` and `scroll-padding`
 * stay in sync without hardcoded pixels.
 */

export const SITE_HEADER_HEIGHT_VAR = "--site-header-height";
export const COMPARISON_TABLE_HEADER_HEIGHT_VAR =
  "--comparison-table-header-height";

/** Condense the site header well before a comparison table would pin. */
export const SITE_HEADER_CONDENSE_SCROLL_Y = 8;

export const COMPARISON_TABLE_MIN_WIDTH_CLASS =
  "min-w-[44rem] sm:min-w-[52rem]";

export function stackedStickyTop(varName: string): string {
  return `var(${varName}, 0px)`;
}

export function stackedScrollPaddingTop(): string {
  return `calc(var(${SITE_HEADER_HEIGHT_VAR}, 0px) + var(${COMPARISON_TABLE_HEADER_HEIGHT_VAR}, 0px))`;
}

export function setDocumentCssLength(name: string, px: number): void {
  document.documentElement.style.setProperty(name, `${Math.round(px)}px`);
}

export function clearDocumentCssLength(name: string): void {
  document.documentElement.style.removeProperty(name);
}

/**
 * Keep a CSS length variable matched to an element's border-box height.
 * Returns a teardown that disconnects the observer and clears the variable.
 */
export function publishElementHeightVar(
  element: HTMLElement,
  varName: string,
): () => void {
  const publish = () => {
    setDocumentCssLength(varName, element.getBoundingClientRect().height);
  };
  publish();
  if (typeof ResizeObserver === "undefined") {
    return () => clearDocumentCssLength(varName);
  }
  const observer = new ResizeObserver(publish);
  observer.observe(element);
  return () => {
    observer.disconnect();
    clearDocumentCssLength(varName);
  };
}
