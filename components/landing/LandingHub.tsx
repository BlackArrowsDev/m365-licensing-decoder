import { ModuleCard } from "@/components/landing/ModuleCard";
import { getLandingModules } from "@/lib/landingModules";

export function LandingHub() {
  const modules = getLandingModules();

  return (
    <section aria-labelledby="landing-heading" className="space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-muted-foreground">Toolkit</p>
        <h2
          id="landing-heading"
          className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
        >
          Choose a module
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Compare plans, land on one clear recommendation, and see how
          capabilities stack. Built for MSPs and IT admins.
        </p>
      </div>

      <ul className="grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <li key={module.id} className="min-h-0">
            <ModuleCard module={module} />
          </li>
        ))}
      </ul>
    </section>
  );
}
