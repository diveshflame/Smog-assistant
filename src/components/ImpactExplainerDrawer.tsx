import { RefreshCw, Sparkles, X } from "lucide-react";
import { useEffect } from "react";
import { useCleanAir } from "../context/CleanAirContext";

export function ImpactExplainerDrawer() {
  const {
    explainerOpen,
    explainerRequest,
    explainerData,
    loadingExplainer,
    explainerError,
    closeImpactExplainer,
    openImpactExplainer,
  } = useCleanAir();

  useEffect(() => {
    if (!explainerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImpactExplainer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [explainerOpen, closeImpactExplainer]);

  if (!explainerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#040e1f]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="impact-drawer-title"
      onClick={closeImpactExplainer}
    >
      <div
        className="glass-panel-elevated flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {explainerData?.generatedBy === "gemini"
                    ? "Gemini Impact Explanation"
                    : "Environmental Impact Breakdown"}
                </span>
              </div>
              <h2
                id="impact-drawer-title"
                className="mt-1 font-display text-xl font-bold text-white [text-wrap:balance]"
              >
                {explainerRequest?.actionTitle || "CleanAir Impact Insight"}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeImpactExplainer}
              aria-label="Close impact explainer drawer"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#d8e3fb] transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {explainerError && (
            <div
              role="alert"
              className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100"
            >
              {explainerError}
            </div>
          )}

          {loadingExplainer ? (
            <div className="space-y-4 py-6">
              <div className="flex items-center gap-2.5 text-sm text-[#d8e3fb]">
                <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" aria-hidden="true" />
                <span>Analyzing local smog dynamics &amp; household impact...</span>
              </div>
              <div className="h-24 animate-pulse rounded-2xl bg-white/10" />
              <div className="h-24 animate-pulse rounded-2xl bg-white/10" />
              <div className="h-20 animate-pulse rounded-2xl bg-white/10" />
            </div>
          ) : (
            explainerData && (
              <div className="space-y-5 text-sm leading-relaxed">
                <p className="font-display text-base font-semibold text-emerald-200">
                  {explainerData.headline}
                </p>

                <div className="space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#bbcabf]">
                      Personal &amp; Family Exposure Reduction
                    </h3>
                    <p className="mt-1 text-sm text-[#d8e3fb]">
                      {explainerData.personalExposureImpact}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#bbcabf]">
                      Neighborhood Emissions Impact
                    </h3>
                    <p className="mt-1 text-sm text-[#d8e3fb]">
                      {explainerData.neighborhoodEmissionImpact}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#bbcabf]">
                      Local Winter Smog Physics
                    </h3>
                    <p className="mt-1 text-sm text-[#d8e3fb]">
                      {explainerData.winterInversionInsight}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
                    <h3 className="text-xs font-semibold text-emerald-200">
                      Recommended Next Step
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-100">
                      {explainerData.nextPracticalStep}
                    </p>
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          {explainerRequest && (
            <button
              type="button"
              onClick={() => void openImpactExplainer(explainerRequest)}
              disabled={loadingExplainer}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Regenerate Insight</span>
            </button>
          )}
          <button
            type="button"
            onClick={closeImpactExplainer}
            className="min-h-[40px] rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-[#002113] hover:bg-emerald-400"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
