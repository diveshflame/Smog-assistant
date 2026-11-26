import { Check, CheckSquare, RefreshCw, Sparkles, Square, Wrench } from "lucide-react";
import { useState } from "react";
import { useCleanAir } from "../context/CleanAirContext";
import type { DiyCategory } from "../types/cleanair";
import { cn } from "../utils/cn";

const CATEGORIES: { id: DiyCategory; label: string }[] = [
  { id: "all", label: "All Interventions" },
  { id: "DIY Purifiers", label: "DIY Purifiers" },
  { id: "Ventilation & Sealing", label: "Ventilation & Sealing" },
  { id: "Low-Emission Habits", label: "Low-Emission Habits" },
  { id: "Impact Breakdown", label: "Impact Breakdown" },
];

export function DIYHackGrid({ initialCategory = "all" }: { initialCategory?: DiyCategory }) {
  const {
    diyHacks,
    checkedHackIds,
    toggleHackChecked,
    completedStepKeys,
    toggleStepCompleted,
    roomSqFt,
    setRoomSqFt,
    budgetUsd,
    setBudgetUsd,
    diyPlan,
    loadingDiyPlan,
    diyError,
    generateAiDiyPlan,
    snapshot,
    impactMetrics,
    openImpactExplainer,
  } = useCleanAir();

  const [activeCategory, setActiveCategory] = useState<DiyCategory>(initialCategory);

  const visibleHacks =
    activeCategory === "all" || activeCategory === "Impact Breakdown"
      ? diyHacks
      : diyHacks.filter((h) => h.category === activeCategory);

  const maxChartPm25 = Math.max(40, snapshot.pm25, impactMetrics.baselineIndoorPm25);
  const outdoorWidth = Math.min(100, Math.round((snapshot.pm25 / maxChartPm25) * 100));
  const baselineWidth = Math.min(
    100,
    Math.round((impactMetrics.baselineIndoorPm25 / maxChartPm25) * 100)
  );
  const protectedWidth = Math.min(
    100,
    Math.round((impactMetrics.protectedIndoorPm25 / maxChartPm25) * 100)
  );

  return (
    <section aria-label="DIY Indoor Air Quality Toolkit and Particulate Reduction Modeler" className="space-y-6">
      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            DIY Indoor Air Quality Toolkit
          </h2>
          <p className="mt-1 text-sm text-[#bbcabf]">
            Low-cost, proven ways to scrub fine PM2.5 indoors without expensive hardware.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="DIY toolkit categories"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-white/15 bg-[#081425]/80 p-1"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                  active
                    ? "bg-white/15 text-white"
                    : "text-[#bbcabf]/80 hover:text-white"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Particulate Reduction Modeler & Room Advisor */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Room Size + Budget Controls & Visual Comparison */}
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-white">
                Indoor vs. Outdoor PM2.5 Modeler
              </h3>
              <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                −{impactMetrics.reductionPct}% indoor PM2.5 drop
              </span>
            </div>

            {/* Room size & budget sliders */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="room-sqft-slider" className="font-medium text-[#d8e3fb]">
                    Target Room Area
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {roomSqFt} sq ft
                  </span>
                </div>
                <input
                  id="room-sqft-slider"
                  type="range"
                  min={120}
                  max={800}
                  step={20}
                  value={roomSqFt}
                  onChange={(e) => setRoomSqFt(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="budget-usd-slider" className="font-medium text-[#d8e3fb]">
                    DIY Material Budget
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    ${budgetUsd} USD
                  </span>
                </div>
                <input
                  id="budget-usd-slider"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={budgetUsd}
                  onChange={(e) => setBudgetUsd(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-emerald-400"
                />
              </div>
            </div>

            {/* Visual Horizontal Particulate Comparison Bars */}
            <div className="space-y-3.5 border-t border-white/10 pt-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#bbcabf]">Outdoor Air (Unfiltered)</span>
                  <span className="font-mono font-semibold text-rose-300 tabular-nums">
                    {snapshot.pm25} µg/m³
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${outdoorWidth}%` }}
                    className="h-full rounded-full bg-rose-400 transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#bbcabf]">Indoor Baseline (No DIY Filter)</span>
                  <span className="font-mono font-semibold text-amber-300 tabular-nums">
                    {impactMetrics.baselineIndoorPm25} µg/m³
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${baselineWidth}%` }}
                    className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    Protected Indoor ({checkedHackIds.length} active build
                    {checkedHackIds.length === 1 ? "" : "s"})
                  </span>
                  <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                    {impactMetrics.protectedIndoorPm25} µg/m³
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    style={{ width: `${protectedWidth}%` }}
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Gemini / Calculated DIY Room Plan */}
          <div className="flex flex-col justify-between space-y-4 border-t border-white/10 pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-[#bbcabf]">
                  <Wrench className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>
                    {diyPlan.generatedBy === "gemini"
                      ? "Gemini AI Room Build Plan"
                      : "Calculated Room Build Spec"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void generateAiDiyPlan()}
                  disabled={loadingDiyPlan}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#002113] transition-colors hover:bg-emerald-400 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  {loadingDiyPlan ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{loadingDiyPlan ? "Tailoring Plan..." : "Tailor DIY Plan with AI"}</span>
                </button>
              </div>

              {diyError && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100"
                >
                  {diyError}
                </div>
              )}

              <h4 className="font-display text-lg font-semibold text-white">{diyPlan.planTitle}</h4>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#bbcabf] tabular-nums">
                <span>Est. Cost: ${diyPlan.estimatedTotalCostUsd}</span>
                <span aria-hidden="true">·</span>
                <span>Target CADR: {diyPlan.targetCadrCfm} CFM</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300 font-semibold">
                  −{diyPlan.estimatedPm25DropPercent}% PM2.5
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#bbcabf]">
                {diyPlan.primaryRecommendation}
              </p>

              <ul className="space-y-1.5 text-xs text-[#d8e3fb]">
                {diyPlan.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-emerald-300 tabular-nums">0{idx + 1}.</span>
                    <span className="text-[#bbcabf]">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="border-t border-white/10 pt-3 text-[11px] leading-relaxed text-[#bbcabf]/80">
              Safety Note: {diyPlan.safetyNote}
            </p>
          </div>
        </div>
      </div>

      {/* DIY Hack Cards Grid (hidden only when viewing Impact Breakdown alone? No, keep accessible or show breakdown table!) */}
      {activeCategory === "Impact Breakdown" ? (
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Active Intervention &amp; Exposure Breakdown
              </h3>
              <p className="text-xs text-[#bbcabf]">
                Every selected build or habit contributes directly to your household Clean Air Score (
                {impactMetrics.cleanAirScore}/100).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                void openImpactExplainer({
                  actionTitle: "Combined DIY Indoor Filtration & Habits",
                  actionContext: `Active builds: ${checkedHackIds.join(", ") || "none"}. Indoor PM2.5 reduced from ${impactMetrics.baselineIndoorPm25} to ${impactMetrics.protectedIndoorPm25} ug/m3.`,
                })
              }
              className="min-h-[38px] rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 whitespace-nowrap"
            >
              Explain Full Breakdown
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#bbcabf]">
                  <th className="py-2.5 pr-4 font-semibold">Intervention</th>
                  <th className="py-2.5 px-3 font-semibold">Category</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Est. Cost</th>
                  <th className="py-2.5 px-3 font-semibold text-right">PM2.5 Cut</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {diyHacks.map((hack) => {
                  const active = checkedHackIds.includes(hack.id);
                  return (
                    <tr key={hack.id} className="hover:bg-white/5">
                      <td className="py-3 pr-4 font-medium text-white">{hack.title}</td>
                      <td className="py-3 px-3 text-[#bbcabf]">{hack.category}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#d8e3fb]">
                        ${hack.costUsd}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-300">
                        −{hack.pm25ReductionPct}%
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleHackChecked(hack.id)}
                          className={cn(
                            "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
                            active
                              ? "bg-emerald-500/20 text-emerald-200"
                              : "bg-white/10 text-[#bbcabf] hover:text-white"
                          )}
                        >
                          {active ? "Active" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleHacks.map((hack) => {
            const isEquipped = checkedHackIds.includes(hack.id);

            return (
              <article
                key={hack.id}
                className={cn(
                  "glass-panel flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-colors",
                  isEquipped && "border-emerald-400/35"
                )}
              >
                <div className="space-y-4">
                  {/* Unboxed quiet metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#bbcabf] tabular-nums">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{hack.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>${hack.costUsd}</span>
                      <span aria-hidden="true">·</span>
                      <span>{hack.buildTimeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-emerald-300">{hack.cadrRating}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleHackChecked(hack.id)}
                      className={cn(
                        "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0",
                        isEquipped
                          ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                          : "border-white/15 bg-white/5 text-[#d8e3fb] hover:bg-white/10"
                      )}
                    >
                      {isEquipped ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Equipped</span>
                        </>
                      ) : (
                        <span>Add to Home Plan</span>
                      )}
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">{hack.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#bbcabf]">{hack.summary}</p>
                  </div>

                  {/* Materials List */}
                  <div className="border-t border-white/10 pt-3">
                    <div className="text-xs font-semibold text-[#d8e3fb]">Materials Checklist</div>
                    <ul className="mt-2 space-y-1.5">
                      {hack.materials.map((mat, i) => {
                        const key = `${hack.id}:mat:${i}`;
                        const done = completedStepKeys.includes(key);
                        return (
                          <li key={key}>
                            <button
                              type="button"
                              onClick={() => toggleStepCompleted(key)}
                              className="flex w-full items-start gap-2 rounded-lg py-0.5 text-left text-xs transition-colors hover:text-white"
                            >
                              {done ? (
                                <CheckSquare
                                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Square
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#bbcabf]/70"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={cn(
                                  "leading-snug",
                                  done ? "line-through text-[#bbcabf]/60" : "text-[#bbcabf]"
                                )}
                              >
                                {mat}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Step-by-Step Setup Checklist */}
                  <div className="border-t border-white/10 pt-3">
                    <div className="text-xs font-semibold text-[#d8e3fb]">
                      Step-by-Step Setup
                    </div>
                    <ol className="mt-2 space-y-1.5">
                      {hack.steps.map((step, i) => {
                        const key = `${hack.id}:step:${i}`;
                        const done = completedStepKeys.includes(key);
                        return (
                          <li key={key}>
                            <button
                              type="button"
                              onClick={() => toggleStepCompleted(key)}
                              className="flex w-full items-start gap-2 rounded-lg py-0.5 text-left text-xs transition-colors hover:text-white"
                            >
                              {done ? (
                                <CheckSquare
                                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Square
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#bbcabf]/70"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={cn(
                                  "leading-snug",
                                  done ? "line-through text-[#bbcabf]/60" : "text-[#bbcabf]"
                                )}
                              >
                                <span className="font-mono text-[#d8e3fb] mr-1">{i + 1}.</span>
                                {step}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                  <span className="font-mono text-emerald-300 tabular-nums">
                    Expected reduction: −{hack.pm25ReductionPct}% PM2.5
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void openImpactExplainer({
                        actionTitle: hack.title,
                        actionContext: `${hack.summary} Estimated cost $${hack.costUsd}, ${hack.cadrRating}.`,
                      })
                    }
                    className="font-semibold text-white hover:text-emerald-300 transition-colors"
                  >
                    Explain Physics
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
