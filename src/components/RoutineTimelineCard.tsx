import { AlertCircle, CheckCircle2, Clock, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";
import { useCleanAir } from "../context/CleanAirContext";
import { cn } from "../utils/cn";

export function RoutineTimelineCard() {
  const { routinePlan, loadingRoutine, openImpactExplainer } = useCleanAir();

  const getPeriodIcon = (period: string) => {
    const p = period.toLowerCase();
    if (p.includes("morning")) return Sunrise;
    if (p.includes("afternoon")) return Sun;
    return Sunset;
  };

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("safe")) {
      return {
        textClass: "text-emerald-300",
        Icon: CheckCircle2,
      };
    }
    if (s.includes("high")) {
      return {
        textClass: "text-rose-300",
        Icon: AlertCircle,
      };
    }
    return {
      textClass: "text-amber-300",
      Icon: Clock,
    };
  };

  return (
    <section aria-label="Time-blocked daily routine schedule" className="space-y-4">
      <div className="glass-panel rounded-2xl px-5 py-4">
        <div className="text-xs font-medium text-[#bbcabf]">Today&apos;s CleanAir Strategy</div>
        <p className="mt-1 text-sm leading-relaxed text-white">
          {loadingRoutine
            ? "Generating personalized Morning, Afternoon, and Evening guidance..."
            : routinePlan.summaryHeadline}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {routinePlan.blocks.map((block, index) => {
          const PeriodIcon = getPeriodIcon(block.period);
          const { textClass, Icon: StatusIcon } = getStatusStyle(block.exposureStatus);

          return (
            <article
              key={`${block.period}-${index}`}
              className={cn(
                "glass-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-opacity",
                loadingRoutine && "opacity-60"
              )}
            >
              <div className="space-y-4">
                {/* Clean unboxed header metadata */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <PeriodIcon className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span>{block.period}</span>
                    <span className="text-[#bbcabf]/60" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-[#bbcabf] tabular-nums">
                      {block.timeWindow}
                    </span>
                  </span>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-semibold whitespace-nowrap",
                      textClass
                    )}
                  >
                    <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{block.exposureStatus}</span>
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold leading-snug text-white">
                  {block.title}
                </h3>

                <dl className="space-y-3 border-t border-white/10 pt-3 text-xs leading-relaxed">
                  <div>
                    <dt className="font-semibold text-[#d8e3fb]">Indoor vs. Outdoor Window</dt>
                    <dd className="mt-0.5 text-[#bbcabf]">{block.outdoorGuidance}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#d8e3fb]">Ventilation &amp; Filtration</dt>
                    <dd className="mt-0.5 text-[#bbcabf]">{block.ventilationAdvice}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#d8e3fb]">Low-Emission Alternative</dt>
                    <dd className="mt-0.5 text-[#bbcabf]">{block.ecoAlternative}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="line-clamp-2 text-[11px] leading-snug text-[#bbcabf]/85">
                  {block.whyItMatters}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    void openImpactExplainer({
                      actionTitle: `${block.period}: ${block.title}`,
                      actionContext: `${block.ecoAlternative} | ${block.ventilationAdvice}`,
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Explain Impact</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
