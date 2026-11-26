import { ArrowRight, CalendarClock, ShieldAlert, Wrench } from "lucide-react";
import { ActionToggleControls } from "./components/ActionToggleControls";
import { AQIHeroGauge } from "./components/AQIHeroGauge";
import { DIYHackGrid } from "./components/DIYHackGrid";
import { HeaderBar } from "./components/HeaderBar";
import { HourlyForecastSlider } from "./components/HourlyForecastSlider";
import { HouseholdProfileModal } from "./components/HouseholdProfileModal";
import { ImpactExplainerDrawer } from "./components/ImpactExplainerDrawer";
import { LocationToolbar } from "./components/LocationToolbar";
import { MetricsSummaryRow } from "./components/MetricsSummaryRow";
import { RoutineTimelineCard } from "./components/RoutineTimelineCard";
import { CleanAirProvider, useCleanAir } from "./context/CleanAirContext";
import { cn } from "./utils/cn";

function CleanAirWorkspace() {
  const { activeView, setActiveView, tier, routinePlan, impactMetrics } = useCleanAir();

  // Dynamic atmospheric gradient reacting to active AQI tier
  const atmosphericBackdrop =
    tier === "good"
      ? "bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.22),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(78,222,163,0.12),transparent_52%),linear-gradient(180deg,#081425_0%,#0b192c_55%,#040e1f_100%)]"
      : tier === "moderate"
      ? "bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.20),transparent_48%),radial-gradient(ellipse_at_bottom_right,rgba(255,185,95,0.10),transparent_52%),linear-gradient(180deg,#0a1424_0%,#141d2e_55%,#060d19_100%)]"
      : "bg-[radial-gradient(ellipse_at_top_left,rgba(239,68,68,0.24),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(30,41,59,0.75),transparent_58%),linear-gradient(180deg,#121723_0%,#1e2432_50%,#090e18_100%)]";

  return (
    <div className={cn("min-h-screen transition-colors duration-500", atmosphericBackdrop)}>
      <HeaderBar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <LocationToolbar />

        {activeView === "dashboard" && (
          <div className="space-y-6">
            <AQIHeroGauge />
            <HourlyForecastSlider />
            <MetricsSummaryRow />

            {/* Quick Navigation Teasers to Routine Planner & DIY Toolkit */}
            <section
              aria-label="Next steps for daily routine and indoor air protection"
              className="grid grid-cols-1 gap-5 lg:grid-cols-2"
            >
              <div className="glass-panel flex flex-col justify-between rounded-2xl p-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    <span>Low-Emission Daily Routine Planner</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    Morning, Afternoon &amp; Evening Smog Windows
                  </h2>
                  <p className="text-xs leading-relaxed text-[#bbcabf]">
                    {routinePlan.summaryHeadline}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs text-[#bbcabf] tabular-nums">
                    3 time blocks ready · Commute &amp; heating switches
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveView("routine")}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap shrink-0"
                  >
                    <span>Plan Routine</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="glass-panel flex flex-col justify-between rounded-2xl p-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                    <Wrench className="h-4 w-4" aria-hidden="true" />
                    <span>DIY Indoor Air Quality Toolkit</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    Box Fan + MERV-13 &amp; Room PM2.5 Modeler
                  </h2>
                  <p className="text-xs leading-relaxed text-[#bbcabf]">
                    Reduce estimated indoor fine particulates from{" "}
                    <span className="font-mono text-white tabular-nums">
                      {impactMetrics.baselineIndoorPm25} µg/m³
                    </span>{" "}
                    down to{" "}
                    <span className="font-mono text-emerald-300 tabular-nums">
                      {impactMetrics.protectedIndoorPm25} µg/m³
                    </span>{" "}
                    with low-cost builds starting at $25.
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs text-[#bbcabf]">
                    Step-by-step checklists · Interactive room calculator
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveView("toolkit")}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap shrink-0"
                  >
                    <span>Open Toolkit</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeView === "routine" && (
          <div className="space-y-6">
            <ActionToggleControls />
            <RoutineTimelineCard />
          </div>
        )}

        {activeView === "toolkit" && <DIYHackGrid key="toolkit" initialCategory="all" />}

        {activeView === "impact" && (
          <div className="space-y-6">
            <MetricsSummaryRow />
            <ActionToggleControls />
            <DIYHackGrid key="impact" initialCategory="Impact Breakdown" />
          </div>
        )}
      </main>

      <footer className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 border-t border-white/10 px-4 py-6 text-xs text-[#bbcabf]/80 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>
            CleanAir Companion keeps exact GPS coordinates local to your device.
          </span>
        </div>
        <span>Informational environmental guidance · Not a medical substitute</span>
      </footer>

      <ImpactExplainerDrawer />
      <HouseholdProfileModal />
    </div>
  );
}

export default function App() {
  return (
    <CleanAirProvider>
      <CleanAirWorkspace />
    </CleanAirProvider>
  );
}
