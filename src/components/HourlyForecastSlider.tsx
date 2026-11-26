import { Clock, Thermometer, Wind } from "lucide-react";
import { useMemo } from "react";
import { useCleanAir } from "../context/CleanAirContext";
import { getAqiTier } from "../data/presets";
import { cn } from "../utils/cn";

export function HourlyForecastSlider() {
  const { snapshot, selectedHourIndex, setSelectedHourIndex } = useCleanAir();

  const { cleanestIdx, peakIdx, maxAqi } = useMemo(() => {
    let minI = 0;
    let maxI = 0;
    let peakVal = 100;
    snapshot.hourly.forEach((pt, idx) => {
      if (pt.aqi < snapshot.hourly[minI].aqi) minI = idx;
      if (pt.aqi > snapshot.hourly[maxI].aqi) maxI = idx;
      if (pt.aqi > peakVal) peakVal = pt.aqi;
    });
    return { cleanestIdx: minI, peakIdx: maxI, maxAqi: Math.max(120, peakVal) };
  }, [snapshot.hourly]);

  const selectedPoint = snapshot.hourly[selectedHourIndex] ?? snapshot.hourly[0];

  return (
    <section
      aria-label="Hourly air quality and weather forecast"
      className="glass-panel rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            24-Hour Air Quality &amp; Inversion Window Forecast
          </h2>
          <p className="mt-0.5 text-xs text-[#bbcabf]">
            Cleanest outdoor window:{" "}
            <span className="font-semibold text-emerald-300">
              {snapshot.hourly[cleanestIdx]?.label} ({snapshot.hourly[cleanestIdx]?.aqi} AQI)
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            Peak smog risk:{" "}
            <span className="font-semibold text-rose-300">
              {snapshot.hourly[peakIdx]?.label} ({snapshot.hourly[peakIdx]?.aqi} AQI)
            </span>
          </p>
        </div>

        {selectedPoint && (
          <div className="flex items-center gap-3 text-xs text-[#d8e3fb] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#bbcabf]" aria-hidden="true" />
              {selectedPoint.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold">
              {selectedPoint.aqi} AQI ({selectedPoint.pm25} µg/m³)
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Thermometer className="h-3.5 w-3.5 text-[#bbcabf]" aria-hidden="true" />
              {selectedPoint.tempC}°C
            </span>
            <span className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5 text-[#bbcabf]" aria-hidden="true" />
              {selectedPoint.windKmh} km/h
            </span>
          </div>
        )}
      </div>

      {/* Horizontal scrollable timeline strip */}
      <div className="forecast-scroll mt-5 flex gap-2.5 overflow-x-auto pb-2">
        {snapshot.hourly.map((hour, idx) => {
          const hourTier = getAqiTier(hour.aqi);
          const isSelected = idx === selectedHourIndex;
          const isCleanest = idx === cleanestIdx;
          const barHeightPct = Math.max(18, Math.round((hour.aqi / maxAqi) * 100));

          const barColor =
            hourTier === "good"
              ? "bg-emerald-400"
              : hourTier === "moderate"
              ? "bg-amber-400"
              : "bg-rose-400";

          return (
            <button
              key={hour.time + idx}
              type="button"
              onClick={() => setSelectedHourIndex(idx)}
              className={cn(
                "flex min-w-[78px] flex-col items-center justify-between rounded-xl border px-2.5 py-3 text-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                isSelected
                  ? "border-white/40 bg-white/15"
                  : isCleanest
                  ? "border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/15"
                  : "border-white/10 bg-[#081425]/55 hover:bg-white/10"
              )}
            >
              <span className="text-[11px] font-medium text-[#bbcabf] tabular-nums whitespace-nowrap">
                {hour.label}
              </span>

              <div className="my-2.5 flex h-14 w-full items-end justify-center">
                <div
                  style={{ height: `${barHeightPct}%` }}
                  className={cn("w-2.5 rounded-full transition-all", barColor)}
                />
              </div>

              <span className="font-mono text-sm font-bold text-white tabular-nums">
                {hour.aqi}
              </span>
              <span className="mt-0.5 text-[10px] text-[#bbcabf] tabular-nums">
                {hour.tempC}°C
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
