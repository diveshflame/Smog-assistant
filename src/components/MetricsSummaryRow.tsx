import { ArrowUpRight, Leaf, Shield, Sparkles } from "lucide-react";
import { useCleanAir } from "../context/CleanAirContext";

export function MetricsSummaryRow() {
  const { impactMetrics, toggles, activeZoneName, openImpactExplainer, setActiveView } =
    useCleanAir();

  return (
    <section aria-label="Household clean air and avoided emissions summary" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Avoided Emissions Counter */}
      <div className="glass-panel flex flex-col justify-between rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#bbcabf]">Daily Avoided Emissions</span>
          <Leaf className="h-4 w-4 text-emerald-400" aria-hidden="true" />
        </div>
        <div className="mt-3">
          <div className="font-display text-3xl font-bold text-white tabular-nums">
            {impactMetrics.co2SavedKg} kg CO₂{" "}
            <span className="text-sm font-normal text-[#bbcabf]">saved today</span>
          </div>
          <p className="mt-1 text-xs text-[#bbcabf] tabular-nums">
            {impactMetrics.pm25AvoidedGrams} g PM2.5 prevented · {impactMetrics.cumulativeCo2SavedKg}{" "}
            kg weekly pace
          </p>
        </div>
      </div>

      {/* Household Clean Air Score */}
      <div className="glass-panel flex flex-col justify-between rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#bbcabf]">Household Clean Air Score</span>
          <Shield className="h-4 w-4 text-emerald-400" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-end justify-between gap-4">
          <div>
            <div className="font-display text-3xl font-bold text-white tabular-nums">
              {impactMetrics.cleanAirScore}
              <span className="text-lg font-medium text-[#bbcabf]">/100</span>
            </div>
            <p className="mt-1 text-xs text-[#bbcabf] tabular-nums">
              Indoor estimate {impactMetrics.protectedIndoorPm25} µg/m³ (−
              {impactMetrics.reductionPct}% vs unmitigated)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveView("toolkit")}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <span>Boost IAQ</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* One-tap AI Impact Explanation trigger */}
      <div className="glass-panel flex flex-col justify-between rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#bbcabf]">AI Exposure &amp; Smog Insight</span>
          <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="text-xs leading-relaxed text-[#bbcabf]">
            See how your {toggles.commuteMode.replace("_", " ")} &amp; indoor filtration choices
            protect {activeZoneName}.
          </p>
          <button
            type="button"
            onClick={() =>
              void openImpactExplainer({
                actionTitle: "Daily CleanAir Habit Mix",
                actionContext: `Commute: ${toggles.commuteMode}, Indoor: ${toggles.indoorMode}, Heating: ${toggles.heatingAdjustment}.`,
              })
            }
            className="min-h-[40px] rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Explain Impact
          </button>
        </div>
      </div>
    </section>
  );
}
