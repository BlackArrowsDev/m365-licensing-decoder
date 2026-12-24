import { ModuleCard } from "@/components/landing/ModuleCard";
import { getLandingModules } from "@/lib/landingModules";

export function LandingHub() {
  const modules = getLandingModules();

  return (
    <section aria-labelledby="landing-heading" className="space-y-8">
      <div
        data-landing-hero
        className="rounded-[var(--card-radius)] bg-[var(--hero-bg)] p-[var(--hero-padding)] text-[color:var(--hero-fg)]"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[color:var(--hero-muted)]">Toolkit</p>
          <h2
            id="landing-heading"
            className="brand-display mt-3 text-[length:var(--hero-title-size)] leading-[1.1]"
          >
            Choose a module
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[color:var(--hero-muted)] sm:text-base">
            Compare plans, land on one clear recommendation, and see how
            capabilities stack. Built for MSPs and IT admins.
          </p>
        </div>
      </div>

      <ul className="grid list-none gap-[var(--grid-gap)] p-0 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <li key={module.id} className="min-h-0">
            <ModuleCard module={module} />
          </li>
        ))}
      </ul>
    </section>
  );
}
