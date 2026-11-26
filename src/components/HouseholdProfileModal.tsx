import { ShieldCheck, X } from "lucide-react";
import { useEffect } from "react";
import { useCleanAir } from "../context/CleanAirContext";

export function HouseholdProfileModal() {
  const { profile, updateProfile, profileModalOpen, setProfileModalOpen } = useCleanAir();

  useEffect(() => {
    if (!profileModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [profileModalOpen, setProfileModalOpen]);

  if (!profileModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040e1f]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="household-modal-title"
      onClick={() => setProfileModalOpen(false)}
    >
      <div
        className="glass-panel-elevated w-full max-w-lg rounded-3xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 id="household-modal-title" className="font-display text-xl font-bold text-white">
              Household &amp; Sensitivity Profile
            </h2>
            <p className="mt-1 text-xs text-[#bbcabf]">
              Stored locally in your browser to tailor air-quality guidance and impact metrics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProfileModalOpen(false)}
            aria-label="Close household profile modal"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#d8e3fb] hover:bg-white/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="household-size-input"
              className="block text-xs font-semibold text-[#d8e3fb]"
            >
              Household Size: <span className="font-mono">{profile.householdSize} residents</span>
            </label>
            <input
              id="household-size-input"
              type="range"
              min={1}
              max={8}
              value={profile.householdSize}
              onChange={(e) => updateProfile({ householdSize: Number(e.target.value) })}
              className="mt-2 h-2 w-full cursor-pointer accent-emerald-400"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/15 bg-[#081425]/60 p-3 text-xs">
              <input
                type="checkbox"
                checked={profile.hasChildren}
                onChange={(e) => updateProfile({ hasChildren: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-emerald-400"
              />
              <div>
                <div className="font-semibold text-white">Children at Home</div>
                <div className="text-[#bbcabf]">Stricter outdoor play &amp; school run alerts.</div>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/15 bg-[#081425]/60 p-3 text-xs">
              <input
                type="checkbox"
                checked={profile.hasSensitiveMembers}
                onChange={(e) => updateProfile({ hasSensitiveMembers: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-emerald-400"
              />
              <div>
                <div className="font-semibold text-white">Older / Sensitive Lungs</div>
                <div className="text-[#bbcabf]">Prioritize asthma &amp; cardiopulmonary thresholds.</div>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="primary-commute-select"
                className="block text-xs font-semibold text-[#d8e3fb]"
              >
                Typical Baseline Commute
              </label>
              <select
                id="primary-commute-select"
                value={profile.primaryCommute}
                onChange={(e) => updateProfile({ primaryCommute: e.target.value })}
                className="mt-1.5 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#081425]/80 px-3 py-2 text-xs text-white"
              >
                <option value="Mixed Car + Bus">Mixed Car + Bus</option>
                <option value="Daily Solo Car">Daily Solo Car</option>
                <option value="Public Transit">Public Transit</option>
                <option value="Work From Home">Work From Home</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="heating-setup-select"
                className="block text-xs font-semibold text-[#d8e3fb]"
              >
                Home Heating Setup
              </label>
              <select
                id="heating-setup-select"
                value={profile.heatingSetup}
                onChange={(e) => updateProfile({ heatingSetup: e.target.value })}
                className="mt-1.5 min-h-[40px] w-full rounded-xl border border-white/15 bg-[#081425]/80 px-3 py-2 text-xs text-white"
              >
                <option value="Forced-Air Gas Furnace">Forced-Air Gas Furnace</option>
                <option value="Electric Heat Pump">Electric Heat Pump</option>
                <option value="Radiator / Hydronic">Radiator / Hydronic</option>
                <option value="Gas + Wood Fireplace">Gas + Wood Fireplace</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Privacy Guarantee: Your exact GPS coordinates are never transmitted or stored on any
              server.
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setProfileModalOpen(false)}
            className="min-h-[40px] rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-[#002113] hover:bg-emerald-400"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
