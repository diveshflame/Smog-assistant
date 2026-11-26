import { BellRing, LocateFixed, MapPin, RefreshCw, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useCleanAir } from "../context/CleanAirContext";
import { getTierMetadata } from "../data/presets";
import { cn } from "../utils/cn";

export function LocationToolbar() {
  const {
    presets,
    selectedCityId,
    selectCity,
    usingGeolocation,
    activeAreaCode,
    requestGeolocation,
    refreshAirQuality,
    loadingAqi,
    aqiNotice,
    scenarioOverride,
    setScenarioOverride,
    tier,
    snapshot,
  } = useCleanAir();

  const [clockLabel, setClockLabel] = useState(() =>
    new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setClockLabel(
        new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })
      );
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const tierMeta = getTierMetadata(tier);
  const dateLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <section aria-label="Location and air quality status controls" className="space-y-3">
      <div className="glass-panel rounded-2xl px-4 py-3.5 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Location selector + local privacy action */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-[#bbcabf]">
              <MapPin className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <label htmlFor="city-zone-select" className="sr-only">
                Select City or Airshed Zone
              </label>
              <select
                id="city-zone-select"
                value={usingGeolocation ? "__geo__" : selectedCityId}
                onChange={(e) => {
                  if (e.target.value !== "__geo__") {
                    selectCity(e.target.value);
                  }
                }}
                className="min-h-[40px] rounded-lg border border-white/15 bg-[#081425]/80 px-3 py-2 text-sm font-medium text-[#d8e3fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {usingGeolocation && <option value="__geo__">Local Browser Zone</option>}
                {presets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.city} ({preset.areaCode.split(" · ")[0]})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={requestGeolocation}
              title="Exact coordinates remain private on your device; only anonymized grid coordinates are used for AQI lookup."
              className={cn(
                "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                usingGeolocation
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-white/15 bg-white/5 text-[#bbcabf] hover:bg-white/10 hover:text-white"
              )}
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Use My Area</span>
            </button>

            <button
              type="button"
              onClick={() => void refreshAirQuality()}
              disabled={loadingAqi}
              aria-label="Refresh air quality readings"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#bbcabf] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", loadingAqi && "animate-spin")}
                aria-hidden="true"
              />
              <span>{loadingAqi ? "Updating..." : "Refresh"}</span>
            </button>
          </div>

          {/* Timestamp, alert badge & scenario switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
            <div className="flex items-center gap-2 text-xs text-[#bbcabf] tabular-nums">
              <span>{activeAreaCode}</span>
              <span aria-hidden="true">·</span>
              <span>
                {dateLabel}, {clockLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {snapshot.source === "live"
                  ? "Live Open-Meteo"
                  : snapshot.source === "scenario"
                  ? "Simulated Tier"
                  : "Winter Baseline"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0",
                  tierMeta.badgeColor
                )}
              >
                {tier === "severe" ? (
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{tierMeta.shortLabel}</span>
              </div>

              {/* Segmented scenario preview control */}
              <div
                role="group"
                aria-label="Air quality condition mode"
                className="inline-flex items-center rounded-lg border border-white/15 bg-[#081425]/70 p-0.5"
              >
                {(
                  [
                    { id: "live", label: "Live" },
                    { id: "good", label: "Safe" },
                    { id: "moderate", label: "Mod" },
                    { id: "severe", label: "Smog" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScenarioOverride(opt.id)}
                    className={cn(
                      "min-h-[30px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0",
                      scenarioOverride === opt.id
                        ? "bg-white/15 text-white"
                        : "text-[#bbcabf]/75 hover:text-white"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {aqiNotice && (
        <div
          role="status"
          className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100"
        >
          {aqiNotice}
        </div>
      )}
    </section>
  );
}
