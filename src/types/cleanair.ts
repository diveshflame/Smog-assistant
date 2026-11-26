export type AqiTier = "good" | "moderate" | "severe";

export type NavView = "dashboard" | "routine" | "toolkit" | "impact";

export type CommuteMode = "solo_car" | "public_transit" | "ev_carpool" | "cycling_walk";

export type IndoorMode = "sealed_diy_filter" | "hepa_recirculate" | "smart_window_purge";

export type HeatingAdjustment = "standard_gas" | "heat_pump_eco" | "no_wood_burn";

export type DiyCategory =
  | "all"
  | "DIY Purifiers"
  | "Ventilation & Sealing"
  | "Low-Emission Habits"
  | "Impact Breakdown";

export interface HourlyForecastPoint {
  time: string;
  label: string;
  aqi: number;
  pm25: number;
  tempC: number;
  windKmh: number;
}

export interface AirQualitySnapshot {
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  tempC: number;
  humidity: number;
  windKmh: number;
  source: "live" | "baseline" | "scenario";
  fetchedAt: string;
  hourly: HourlyForecastPoint[];
}

export interface CityZonePreset {
  id: string;
  city: string;
  areaCode: string;
  region: string;
  lat: number;
  lon: number;
  baseline: Omit<AirQualitySnapshot, "source" | "fetchedAt">;
}

export interface HouseholdProfile {
  householdSize: number;
  hasChildren: boolean;
  hasSensitiveMembers: boolean;
  primaryCommute: string;
  heatingSetup: string;
  areaLabel: string;
}

export interface ActionToggles {
  commuteMode: CommuteMode;
  indoorMode: IndoorMode;
  heatingAdjustment: HeatingAdjustment;
}

export interface RoutineBlock {
  period: "Morning" | "Afternoon" | "Evening" | string;
  timeWindow: string;
  exposureStatus: "Safe Window" | "Caution" | "High Exposure" | string;
  title: string;
  outdoorGuidance: string;
  ventilationAdvice: string;
  ecoAlternative: string;
  whyItMatters: string;
}

export interface DailyRoutinePlan {
  generatedBy: "gemini" | "baseline";
  summaryHeadline: string;
  blocks: RoutineBlock[];
  generatedAt: string;
}

export interface DiyHack {
  id: string;
  title: string;
  category: Exclude<DiyCategory, "all" | "Impact Breakdown">;
  costUsd: number;
  buildTimeLabel: string;
  cadrRating: string;
  pm25ReductionPct: number;
  summary: string;
  materials: string[];
  steps: string[];
}

export interface DiyAdvisorPlan {
  generatedBy: "gemini" | "baseline";
  planTitle: string;
  targetCadrCfm: number;
  estimatedPm25DropPercent: number;
  estimatedTotalCostUsd: number;
  primaryRecommendation: string;
  materials: string[];
  steps: string[];
  safetyNote: string;
}

export interface ImpactMetrics {
  co2SavedKg: number;
  pm25AvoidedGrams: number;
  cleanAirScore: number;
  baselineIndoorPm25: number;
  protectedIndoorPm25: number;
  reductionPct: number;
  cumulativeCo2SavedKg: number;
}

export interface ImpactExplanationRequest {
  actionTitle: string;
  actionContext: string;
}

export interface ImpactExplanationResponse {
  generatedBy: "gemini" | "baseline";
  headline: string;
  personalExposureImpact: string;
  neighborhoodEmissionImpact: string;
  winterInversionInsight: string;
  nextPracticalStep: string;
}
