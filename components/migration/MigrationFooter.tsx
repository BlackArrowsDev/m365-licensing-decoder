export function MigrationFooter({ lastUpdated }: { lastUpdated: string }) {
  return (
    <p
      id="licensing-disclaimer"
      className="mt-10 scroll-mt-24 border-t border-border pt-6 text-center text-xs leading-relaxed text-muted-foreground dark:text-white"
    >
      Plan comparisons use curated data aligned with Microsoft Modern Work Plan Comparison
      materials and the July 2026 commercial pricelist. Prices are MSRP in USD (with-Teams,
      annual commitment), may vary by region, and are not a substitute for licensing advice —
      verify with Microsoft before purchasing. Last updated {lastUpdated}.
    </p>
  );
}
