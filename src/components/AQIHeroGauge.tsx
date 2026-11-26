import { AlertTriangle, Droplets, ShieldCheck, Thermometer, Wind } from "lucide-react";
import { useCleanAir } from "../context/CleanAirContext";
import { getTierMetadata } from "../data/presets";
import { cn } from "../utils/cn";

export function AQIHeroGauge() {
  const { snapshot, tier, activeZoneName, profile, setActiveView, openImpactExplainer } =
    useCleanAir();
  const tierMeta = getTierMetadata(tier);

  // Circular arc math (240 degree sweep)
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 240 / 360;
  const maxArcLength = circumference * arcFraction;
  const normalizedAqi = Math.min(300, Math.max(0, snapshot.aqi)) / 300;
  const filledLength = maxArcLength * normalizedAqi;

  const glowClass =
    tier === "good"
      ? "from-emerald-500/15 via-transparent to-transparent"
      : tier === "moderate"
      ? "from-amber-500/15 via-transparent to-transparent"
      : "from-rose-500/20 via-transparent to-transparent";

  return (
    <section
      aria-label="Current air quality index gauge and immediate guidance"
      className={cn(
        "glass-panel-elevated relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br",
        glowClass
      )}
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Circular Arc Gauge */}
        <div className="flex flex-col items-center justify-center lg:col-span-5">
          <div className="relative flex h-56 w-56 items-center justify-center">
            <svg
              viewBox="0 0 210 210"
              className="h-full w-full -rotate-[210deg]"
              role="img"
              aria-label={`US AQI Gauge reading ${snapshot.aqi}, ${tierMeta.label}`}
            >
              <circle
                cx="105"
                cy="105"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${maxArcLength} ${circumference}`}
              />
              <circle
                cx="105"
                cy="105"
                r={radius}
                fill="none"
                stroke={tierMeta.accentHex}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${filledLength} ${circumference}`}
                className="transition-[stroke-dasharray,stroke] duration-500 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center pt-2 text-center">
              <span className="text-xs font-medium tracking-wide text-[#bbcabf]">
                US AQI Index
              </span>
              <span className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl tabular-nums">
                {snapshot.aqi}
              </span>
              <span className="mt-1 font-mono text-xs font-semibold text-[#bbcabf] tabular-nums">
                PM2.5 {snapshot.pm25} µg/m³
              </span>
            </div>
          </div>

          <div
            className={cn(
              "mt-1 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold",
              tierMeta.badgeColor
            )}
          >
            {tier === "severe" ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{tierMeta.label}</span>
          </div>
        </div>

        {/* Right: Guidance, Co-Pollutants, Action CTA & Health Disclaimer */}
        <div className="space-y-5 lg:col-span-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#bbcabf]">
              <span>{activeZoneName}</span>
              <span aria-hidden="true">·</span>
              <span>
                Household of {profile.householdSize}
                {profile.hasChildren ? " (with children)" : ""}
                {profile.hasSensitiveMembers ? " · Sensitive lungs" : ""}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl [text-wrap:balance]">
              {tierMeta.guidance}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#bbcabf]">
              {tier === "severe"
                ? "Cold stagnant air is trapping vehicle exhaust and wood-smoke particulates near street level. Keep exterior doors sealed, filter indoor air continuously, and delay strenuous outdoor activity until mid-afternoon mixing."
                : tier === "moderate"
                ? "Fine particulates are elevated during morning and evening rush hours. Batch short errands around the cleanest afternoon window and shift one commute leg to lower-emission transit."
                : "Atmospheric dispersion is healthy across your valley today. Open opposite windows briefly to refresh indoor CO2 and prioritize active outdoor travel."}
            </p>
          </div>

          {/* Pollutant & Weather Grid (clean hairline dividers, no nested cards-within-cards) */}
          <div className="grid grid-cols-2 gap-4 border-y border-white/10 py-4 sm:grid-cols-4">
            <div>
              <div className="text-xs text-[#bbcabf]">PM2.5 Fine</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {snapshot.pm25} <span className="text-xs font-normal text-[#bbcabf]">µg/m³</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#bbcabf]">PM10 Coarse</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {snapshot.pm10} <span className="text-xs font-normal text-[#bbcabf]">µg/m³</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#bbcabf]">NO2 Traffic</div>
              <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
                {snapshot.no2} <span className="text-xs font-normal text-[#bbcabf]">ppb</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-[#bbcabf]">Weather</div>
              <div className="mt-1 flex items-center gap-2 font-mono text-sm font-semibold text-white tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Thermometer className="h-3.5 w-3.5 text-[#bbcabf]" aria-hidden="true" />
                  {snapshot.tempC}°C
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wind className="h-3.5 w-3.5 text-[#bbcabf]" aria-hidden="true" />
                  {snapshot.windKmh}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#bbcabf]">
                  <Droplets className="h-3 w-3" aria-hidden="true" />
                  {snapshot.humidity}%
                </span>
              </div>
            </div>
          </div>

          {/* Actions + Health Disclaimer */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView("routine")}
              className="min-h-[42px] rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#002113] transition-colors hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 whitespace-nowrap shrink-0"
            >
              Open Today&apos;s Low-Emission Routine
            </button>
            <button
              type="button"
              onClick={() =>
                void openImpactExplainer({
                  actionTitle: "Smog Protection & Emission Reduction Plan",
                  actionContext: `Current AQI ${snapshot.aqi} (${snapshot.pm25} ug/m3 PM2.5) in ${activeZoneName}.`,
                })
              }
              className="min-h-[42px] rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0"
            >
              Why Is Smog Elevated?
            </button>
          </div>

          <p className="text-xs leading-relaxed text-[#bbcabf]/80">
            Health Guidance Notice: CleanAir Companion provides informational air-quality planning,
            not medical advice. Children, older adults, and anyone with asthma, COPD, or heart
            conditions should consult a clinician during severe pollution episodes and keep rescue
            medications accessible.
          </p>
        </div>
      </div>
    </section>
  );
}
