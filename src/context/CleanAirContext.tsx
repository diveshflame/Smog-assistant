import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  buildBaselineDiyPlan,
  buildBaselineExplanation,
  buildBaselineRoutine,
  calculateImpactMetrics,
  CITY_PRESETS,
  DIY_HACKS,
  getAqiTier,
  SCENARIO_SNAPSHOTS,
} from "../data/presets";
import type {
  ActionToggles,
  AirQualitySnapshot,
  AqiTier,
  CityZonePreset,
  DailyRoutinePlan,
  DiyAdvisorPlan,
  DiyHack,
  HouseholdProfile,
  ImpactExplanationRequest,
  ImpactExplanationResponse,
  ImpactMetrics,
  NavView,
} from "../types/cleanair";

interface CleanAirContextValue {
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  presets: CityZonePreset[];
  selectedCityId: string;
  selectCity: (cityId: string) => void;
  scenarioOverride: "live" | "good" | "moderate" | "severe";
  setScenarioOverride: (mode: "live" | "good" | "moderate" | "severe") => void;
  usingGeolocation: boolean;
  geoAreaLabel: string | null;
  requestGeolocation: () => void;
  refreshAirQuality: () => Promise<void>;
  loadingAqi: boolean;
  aqiNotice: string | null;
  snapshot: AirQualitySnapshot;
  tier: AqiTier;
  activeZoneName: string;
  activeAreaCode: string;
  selectedHourIndex: number;
  setSelectedHourIndex: (idx: number) => void;
  profile: HouseholdProfile;
  updateProfile: (next: Partial<HouseholdProfile>) => void;
  toggles: ActionToggles;
  updateToggles: (next: Partial<ActionToggles>) => void;
  impactMetrics: ImpactMetrics;
  routinePlan: DailyRoutinePlan;
  loadingRoutine: boolean;
  routineError: string | null;
  generateAiRoutine: () => Promise<void>;
  diyHacks: DiyHack[];
  checkedHackIds: string[];
  toggleHackChecked: (id: string) => void;
  completedStepKeys: string[];
  toggleStepCompleted: (key: string) => void;
  roomSqFt: number;
  setRoomSqFt: (val: number) => void;
  budgetUsd: number;
  setBudgetUsd: (val: number) => void;
  diyPlan: DiyAdvisorPlan;
  loadingDiyPlan: boolean;
  diyError: string | null;
  generateAiDiyPlan: () => Promise<void>;
  explainerOpen: boolean;
  explainerRequest: ImpactExplanationRequest | null;
  explainerData: ImpactExplanationResponse | null;
  loadingExplainer: boolean;
  explainerError: string | null;
  openImpactExplainer: (req: ImpactExplanationRequest) => Promise<void>;
  closeImpactExplainer: () => void;
  profileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
}

const STORAGE_KEY = "cleanair_companion_state_v1";

const DEFAULT_PROFILE: HouseholdProfile = {
  householdSize: 3,
  hasChildren: true,
  hasSensitiveMembers: false,
  primaryCommute: "Mixed Car + Bus",
  heatingSetup: "Forced-Air Gas Furnace",
  areaLabel: "84101 · Valley Floor",
};

const DEFAULT_TOGGLES: ActionToggles = {
  commuteMode: "public_transit",
  indoorMode: "sealed_diy_filter",
  heatingAdjustment: "heat_pump_eco",
};

const CleanAirContext = createContext<CleanAirContextValue | null>(null);

export function CleanAirProvider({ children }: { children: React.ReactNode }) {
  const [activeView, setActiveView] = useState<NavView>("dashboard");
  const [selectedCityId, setSelectedCityId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.selectedCityId) return parsed.selectedCityId;
      }
    } catch {
      // ignore storage errors
    }
    return CITY_PRESETS[0].id;
  });

  const [scenarioOverride, setScenarioOverride] = useState<"live" | "good" | "moderate" | "severe">("live");
  const [usingGeolocation, setUsingGeolocation] = useState(false);
  const [geoCoords, setGeoCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [geoAreaLabel, setGeoAreaLabel] = useState<string | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<AirQualitySnapshot | null>(null);
  const [loadingAqi, setLoadingAqi] = useState(false);
  const [aqiNotice, setAqiNotice] = useState<string | null>(null);
  const [selectedHourIndex, setSelectedHourIndex] = useState(0);

  const [profile, setProfile] = useState<HouseholdProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) return { ...DEFAULT_PROFILE, ...parsed.profile };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  const [toggles, setToggles] = useState<ActionToggles>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.toggles) return { ...DEFAULT_TOGGLES, ...parsed.toggles };
      }
    } catch {
      // ignore
    }
    return DEFAULT_TOGGLES;
  });

  const [checkedHackIds, setCheckedHackIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.checkedHackIds)) return parsed.checkedHackIds;
      }
    } catch {
      // ignore
    }
    return ["box-fan-merv13"];
  });

  const [completedStepKeys, setCompletedStepKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.completedStepKeys)) return parsed.completedStepKeys;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [roomSqFt, setRoomSqFt] = useState(320);
  const [budgetUsd, setBudgetUsd] = useState(45);

  const [aiRoutine, setAiRoutine] = useState<DailyRoutinePlan | null>(null);
  const [loadingRoutine, setLoadingRoutine] = useState(false);
  const [routineError, setRoutineError] = useState<string | null>(null);

  const [aiDiyPlan, setAiDiyPlan] = useState<DiyAdvisorPlan | null>(null);
  const [loadingDiyPlan, setLoadingDiyPlan] = useState(false);
  const [diyError, setDiyError] = useState<string | null>(null);

  const [explainerOpen, setExplainerOpen] = useState(false);
  const [explainerRequest, setExplainerRequest] = useState<ImpactExplanationRequest | null>(null);
  const [explainerData, setExplainerData] = useState<ImpactExplanationResponse | null>(null);
  const [loadingExplainer, setLoadingExplainer] = useState(false);
  const [explainerError, setExplainerError] = useState<string | null>(null);

  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Persist user preferences locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selectedCityId,
          profile,
          toggles,
          checkedHackIds,
          completedStepKeys,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [selectedCityId, profile, toggles, checkedHackIds, completedStepKeys]);

  const activePreset = useMemo(
    () => CITY_PRESETS.find((c) => c.id === selectedCityId) ?? CITY_PRESETS[0],
    [selectedCityId]
  );

  const activeZoneName = usingGeolocation ? "Local Browser Zone" : activePreset.city;
  const activeAreaCode = usingGeolocation
    ? geoAreaLabel ?? "Anonymized Local Grid"
    : activePreset.areaCode;

  const snapshot: AirQualitySnapshot = useMemo(() => {
    if (scenarioOverride !== "live") {
      return SCENARIO_SNAPSHOTS[scenarioOverride];
    }
    if (liveSnapshot) {
      return liveSnapshot;
    }
    return {
      ...activePreset.baseline,
      source: "baseline",
      fetchedAt: new Date().toISOString(),
    };
  }, [scenarioOverride, liveSnapshot, activePreset]);

  const tier = useMemo(() => getAqiTier(snapshot.aqi), [snapshot.aqi]);

  const impactMetrics = useMemo(
    () => calculateImpactMetrics(snapshot, toggles, profile, roomSqFt, checkedHackIds),
    [snapshot, toggles, profile, roomSqFt, checkedHackIds]
  );

  const baselineRoutine = useMemo(
    () => buildBaselineRoutine(snapshot, profile, toggles, activeZoneName),
    [snapshot, profile, toggles, activeZoneName]
  );

  const routinePlan = aiRoutine ?? baselineRoutine;

  const baselineDiyPlan = useMemo(
    () => buildBaselineDiyPlan(roomSqFt, budgetUsd, snapshot.pm25),
    [roomSqFt, budgetUsd, snapshot.pm25]
  );

  const diyPlan = aiDiyPlan ?? baselineDiyPlan;

  const fetchLiveAqi = useCallback(async (lat: number, lon: number) => {
    setLoadingAqi(true);
    setAqiNotice(null);
    try {
      // Round coordinates locally before sending so exact device location never leaves client
      const safeLat = Math.round(lat * 100) / 100;
      const safeLon = Math.round(lon * 100) / 100;
      const res = await fetch(`/api/air-quality?lat=${safeLat}&lon=${safeLon}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch live readings.");
      }
      setLiveSnapshot({
        ...data.current,
        hourly: Array.isArray(data.hourly) && data.hourly.length > 0 ? data.hourly : activePreset.baseline.hourly,
        source: "live",
        fetchedAt: data.fetchedAt ?? new Date().toISOString(),
      });
      setSelectedHourIndex(0);
    } catch (err) {
      setLiveSnapshot(null);
      setAqiNotice(
        err instanceof Error
          ? err.message
          : "Live air quality endpoint unavailable. Displaying regional winter baseline."
      );
    } finally {
      setLoadingAqi(false);
    }
  }, [activePreset.baseline.hourly]);

  useEffect(() => {
    if (scenarioOverride !== "live") return;
    if (usingGeolocation && geoCoords) {
      void fetchLiveAqi(geoCoords.lat, geoCoords.lon);
    } else {
      void fetchLiveAqi(activePreset.lat, activePreset.lon);
    }
  }, [activePreset.lat, activePreset.lon, fetchLiveAqi, geoCoords, scenarioOverride, usingGeolocation]);

  const selectCity = useCallback((cityId: string) => {
    setUsingGeolocation(false);
    setGeoCoords(null);
    setScenarioOverride("live");
    setSelectedCityId(cityId);
    setAiRoutine(null);
    setSelectedHourIndex(0);
  }, []);

  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setAqiNotice("Geolocation is not supported in this browser.");
      return;
    }
    setLoadingAqi(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const approxLat = Math.round(pos.coords.latitude * 100) / 100;
        const approxLon = Math.round(pos.coords.longitude * 100) / 100;
        // Exact coords stay ephemeral in browser scope only; rounded grid sent for AQI lookup
        setUsingGeolocation(true);
        setScenarioOverride("live");
        setGeoCoords({ lat: approxLat, lon: approxLon });
        setGeoAreaLabel(`Grid ${approxLat.toFixed(2)}°, ${approxLon.toFixed(2)}°`);
        setAiRoutine(null);
      },
      () => {
        setLoadingAqi(false);
        setAqiNotice("Location permission declined. Continuing with selected metro zone.");
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  }, []);

  const refreshAirQuality = useCallback(async () => {
    if (scenarioOverride !== "live") {
      setScenarioOverride("live");
      return;
    }
    if (usingGeolocation && geoCoords) {
      await fetchLiveAqi(geoCoords.lat, geoCoords.lon);
    } else {
      await fetchLiveAqi(activePreset.lat, activePreset.lon);
    }
  }, [activePreset.lat, activePreset.lon, fetchLiveAqi, geoCoords, scenarioOverride, usingGeolocation]);

  const updateProfile = useCallback((next: Partial<HouseholdProfile>) => {
    setProfile((prev) => ({ ...prev, ...next }));
    setAiRoutine(null);
  }, []);

  const updateToggles = useCallback((next: Partial<ActionToggles>) => {
    setToggles((prev) => ({ ...prev, ...next }));
  }, []);

  const toggleHackChecked = useCallback((id: string) => {
    setCheckedHackIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleStepCompleted = useCallback((key: string) => {
    setCompletedStepKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }, []);

  const generateAiRoutine = useCallback(async () => {
    setLoadingRoutine(true);
    setRoutineError(null);
    try {
      const res = await fetch("/api/ai/routine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zoneName: activeZoneName,
          areaCode: activeAreaCode,
          aqi: snapshot.aqi,
          pm25: snapshot.pm25,
          no2: snapshot.no2,
          tempC: snapshot.tempC,
          windKmh: snapshot.windKmh,
          localHour: new Date().getHours(),
          profile,
          toggles,
          hourlySummary: snapshot.hourly.slice(0, 12).map((h) => ({
            label: h.label,
            aqi: h.aqi,
            pm25: h.pm25,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to personalize daily routine with AI.");
      }
      setAiRoutine({
        generatedBy: "gemini",
        summaryHeadline: data.summaryHeadline || baselineRoutine.summaryHeadline,
        blocks: Array.isArray(data.blocks) && data.blocks.length > 0 ? data.blocks : baselineRoutine.blocks,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setRoutineError(
        err instanceof Error
          ? `${err.message} Showing baseline winter smog schedule below.`
          : "AI personalization unavailable. Showing baseline winter smog schedule."
      );
    } finally {
      setLoadingRoutine(false);
    }
  }, [activeAreaCode, activeZoneName, baselineRoutine, profile, snapshot, toggles]);

  const generateAiDiyPlan = useCallback(async () => {
    setLoadingDiyPlan(true);
    setDiyError(null);
    try {
      const res = await fetch("/api/ai/diy-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomSqFt,
          ceilingFt: 8,
          budgetUsd,
          outdoorAqi: snapshot.aqi,
          outdoorPm25: snapshot.pm25,
          heatingSetup: profile.heatingSetup,
          zoneName: activeZoneName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to generate custom DIY IAQ plan.");
      }
      setAiDiyPlan({
        generatedBy: "gemini",
        planTitle: data.planTitle || baselineDiyPlan.planTitle,
        targetCadrCfm: Number(data.targetCadrCfm) || baselineDiyPlan.targetCadrCfm,
        estimatedPm25DropPercent:
          Number(data.estimatedPm25DropPercent) || baselineDiyPlan.estimatedPm25DropPercent,
        estimatedTotalCostUsd:
          Number(data.estimatedTotalCostUsd) || baselineDiyPlan.estimatedTotalCostUsd,
        primaryRecommendation: data.primaryRecommendation || baselineDiyPlan.primaryRecommendation,
        materials: Array.isArray(data.materials) ? data.materials : baselineDiyPlan.materials,
        steps: Array.isArray(data.steps) ? data.steps : baselineDiyPlan.steps,
        safetyNote: data.safetyNote || baselineDiyPlan.safetyNote,
      });
    } catch (err) {
      setDiyError(
        err instanceof Error
          ? `${err.message} Showing calculated baseline build specs.`
          : "AI DIY advisor unavailable. Showing calculated baseline build specs."
      );
    } finally {
      setLoadingDiyPlan(false);
    }
  }, [activeZoneName, baselineDiyPlan, budgetUsd, profile.heatingSetup, roomSqFt, snapshot.aqi, snapshot.pm25]);

  const openImpactExplainer = useCallback(
    async (req: ImpactExplanationRequest) => {
      setExplainerRequest(req);
      setExplainerOpen(true);
      setLoadingExplainer(true);
      setExplainerError(null);

      try {
        const res = await fetch("/api/ai/impact-explainer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actionTitle: req.actionTitle,
            actionContext: req.actionContext,
            zoneName: activeZoneName,
            aqi: snapshot.aqi,
            pm25: snapshot.pm25,
            no2: snapshot.no2,
            profile,
            impactMetrics,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Unable to load AI explanation.");
        }
        setExplainerData({
          generatedBy: "gemini",
          headline: data.headline,
          personalExposureImpact: data.personalExposureImpact,
          neighborhoodEmissionImpact: data.neighborhoodEmissionImpact,
          winterInversionInsight: data.winterInversionInsight,
          nextPracticalStep: data.nextPracticalStep,
        });
      } catch (err) {
        setExplainerError(
          err instanceof Error
            ? `${err.message} Displaying deterministic environmental breakdown.`
            : "AI explanation unavailable. Displaying deterministic environmental breakdown."
        );
        setExplainerData(buildBaselineExplanation(req, snapshot, impactMetrics, activeZoneName));
      } finally {
        setLoadingExplainer(false);
      }
    },
    [activeZoneName, impactMetrics, profile, snapshot]
  );

  const closeImpactExplainer = useCallback(() => {
    setExplainerOpen(false);
  }, []);

  const value: CleanAirContextValue = {
    activeView,
    setActiveView,
    presets: CITY_PRESETS,
    selectedCityId,
    selectCity,
    scenarioOverride,
    setScenarioOverride,
    usingGeolocation,
    geoAreaLabel,
    requestGeolocation,
    refreshAirQuality,
    loadingAqi,
    aqiNotice,
    snapshot,
    tier,
    activeZoneName,
    activeAreaCode,
    selectedHourIndex,
    setSelectedHourIndex,
    profile,
    updateProfile,
    toggles,
    updateToggles,
    impactMetrics,
    routinePlan,
    loadingRoutine,
    routineError,
    generateAiRoutine,
    diyHacks: DIY_HACKS,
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
    explainerOpen,
    explainerRequest,
    explainerData,
    loadingExplainer,
    explainerError,
    openImpactExplainer,
    closeImpactExplainer,
    profileModalOpen,
    setProfileModalOpen,
  };

  return <CleanAirContext.Provider value={value}>{children}</CleanAirContext.Provider>;
}

export function useCleanAir(): CleanAirContextValue {
  const ctx = useContext(CleanAirContext);
  if (!ctx) {
    throw new Error("useCleanAir must be used inside CleanAirProvider");
  }
  return ctx;
}
