import { Bus, Car, Flame, RefreshCw, Shield, Sparkles, Wind } from "lucide-react";
import { useCleanAir } from "../context/CleanAirContext";
import type { CommuteMode, HeatingAdjustment, IndoorMode } from "../types/cleanair";
import { cn } from "../utils/cn";

const COMMUTE_OPTIONS: { id: CommuteMode; label: string; delta: string }[] = [
  { id: "solo_car", label: "Solo Car", delta: "0 kg CO₂" },
  { id: "ev_carpool", label: "EV / Carpool", delta: "−2.3 kg" },
  { id: "public_transit", label: "Public Transit", delta: "−3.1 kg" },
  { id: "cycling_walk", label: "Cycling / Walk", delta: "−4.2 kg" },
];

const INDOOR_OPTIONS: { id: IndoorMode; label: string; note: string }[] = [
  { id: "sealed_diy_filter", label: "Sealed + MERV-13 Fan", note: "Peak Smog" },
  { id: "hepa_recirculate", label: "HEPA Recirculate", note: "Continuous" },
  { id: "smart_window_purge", label: "Timed Window Purge", note: "Afternoon Dip" },
];

const HEATING_OPTIONS: { id: HeatingAdjustment; label: string; note: string }[] = [
  { id: "standard_gas", label: "Standard Gas", note: "Baseline" },
  { id: "heat_pump_eco", label: "Eco Setback / Heat Pump", note: "−1.6 kg CO₂" },
  { id: "no_wood_burn", label: "Zero Wood Smoke", note: "−4.1 g PM2.5" },
];

export function ActionToggleControls() {
  const {
    toggles,
    updateToggles,
    generateAiRoutine,
    loadingRoutine,
    routineError,
    routinePlan,
    impactMetrics,
  } = useCleanAir();

  return (
    <section
      aria-label="Daily lifestyle and emission toggle controls"
      className="glass-panel rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Customize Today&apos;s Commute &amp; Home Controls
          </h2>
          <p className="mt-1 text-xs text-[#bbcabf] tabular-nums">
            Live recalculation: {impactMetrics.co2SavedKg} kg CO₂ saved ·{" "}
            {impactMetrics.pm25AvoidedGrams} g PM2.5 avoided · Score{" "}
            {impactMetrics.cleanAirScore}/100
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            Source:{" "}
            <span className="font-medium text-emerald-300">
              {routinePlan.generatedBy === "gemini" ? "Gemini Personalized" : "Baseline Schedule"}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void generateAiRoutine()}
          disabled={loadingRoutine}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#002113] transition-colors hover:bg-emerald-400 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          {loadingRoutine ? (
            <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{loadingRoutine ? "Personalizing Routine..." : "Personalize Routine with AI"}</span>
        </button>
      </div>

      {routineError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100"
        >
          {routineError}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Commute Toggle */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#d8e3fb]">
            <Bus className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Commute Mode</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {COMMUTE_OPTIONS.map((opt) => {
              const active = toggles.commuteMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateToggles({ commuteMode: opt.id })}
                  className={cn(
                    "flex min-h-[46px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                    active
                      ? "border-emerald-400/50 bg-emerald-500/15 text-white"
                      : "border-white/10 bg-[#081425]/60 text-[#bbcabf] hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span className="text-xs font-semibold whitespace-nowrap">{opt.label}</span>
                  <span className="text-[11px] text-[#bbcabf]/85 tabular-nums">{opt.delta}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Indoor Ventilation / Filtration Mode */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#d8e3fb]">
            <Wind className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Ventilation &amp; Filtration</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {INDOOR_OPTIONS.map((opt) => {
              const active = toggles.indoorMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateToggles({ indoorMode: opt.id })}
                  className={cn(
                    "flex min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                    active
                      ? "border-emerald-400/50 bg-emerald-500/15 text-white"
                      : "border-white/10 bg-[#081425]/60 text-[#bbcabf] hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span className="text-xs font-semibold whitespace-nowrap">{opt.label}</span>
                  <span className="text-[11px] text-[#bbcabf]/85">{opt.note}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Heating Adjustment */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#d8e3fb]">
            <Flame className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Winter Heating Mode</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {HEATING_OPTIONS.map((opt) => {
              const active = toggles.heatingAdjustment === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateToggles({ heatingAdjustment: opt.id })}
                  className={cn(
                    "flex min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                    active
                      ? "border-emerald-400/50 bg-emerald-500/15 text-white"
                      : "border-white/10 bg-[#081425]/60 text-[#bbcabf] hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span className="text-xs font-semibold whitespace-nowrap">{opt.label}</span>
                  <span className="text-[11px] text-[#bbcabf]/85 tabular-nums">{opt.note}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subtle context reminder */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-[#bbcabf]">
        <span className="inline-flex items-center gap-1.5">
          <Car className="h-3.5 w-3.5 text-[#bbcabf]" aria-hidden="true" />
          <span>Skipping cold-start idling saves both neighborhood NO₂ and fuel.</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>Toggles update your Clean Air Score immediately.</span>
        </span>
      </div>
    </section>
  );
}
