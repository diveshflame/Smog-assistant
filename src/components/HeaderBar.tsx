import { SlidersHorizontal } from "lucide-react";
import { useCleanAir } from "../context/CleanAirContext";
import type { NavView } from "../types/cleanair";
import { cn } from "../utils/cn";

const NAV_ITEMS: { id: NavView; label: string }[] = [
  { id: "dashboard", label: "Overview" },
  { id: "routine", label: "Routine Planner" },
  { id: "toolkit", label: "DIY IAQ Toolkit" },
  { id: "impact", label: "Impact Modeler" },
];

export function HeaderBar() {
  const { activeView, setActiveView, setProfileModalOpen } = useCleanAir();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#081425]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setActiveView("dashboard")}
          className="font-display text-lg font-bold tracking-tight text-[#d8e3fb] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0"
        >
          CleanAir Companion
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={cn(
                  "relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded",
                  isActive
                    ? "text-white"
                    : "text-[#bbcabf]/80 hover:text-white"
                )}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#d8e3fb] transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Household Profile</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-white/10 px-3 py-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={cn(
                "min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0",
                isActive
                  ? "bg-white/15 text-white"
                  : "text-[#bbcabf]/80 hover:text-white"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
