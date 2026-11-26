import type {
  ActionToggles,
  AirQualitySnapshot,
  AqiTier,
  CityZonePreset,
  DailyRoutinePlan,
  DiyAdvisorPlan,
  DiyHack,
  HourlyForecastPoint,
  HouseholdProfile,
  ImpactExplanationRequest,
  ImpactExplanationResponse,
  ImpactMetrics,
} from "../types/cleanair";

function buildHourlyCurve(baseAqi: number, basePm25: number, baseTemp: number, baseWind: number): HourlyForecastPoint[] {
  // Winter valley inversion curve: elevated morning & evening peaks, slight afternoon mixing dip
  const offsets = [
    1.0, 1.06, 0.98, 0.88, 0.74, 0.66, 0.62, 0.68, 0.78, 0.92, 1.08, 1.15,
    1.12, 1.04, 0.96, 0.9, 0.88, 0.94, 1.02, 1.08, 1.04, 0.96, 0.9, 0.84,
  ];
  const now = new Date();
  return offsets.map((mult, i) => {
    const dt = new Date(now.getTime() + i * 3600 * 1000);
    const aqi = Math.max(18, Math.round(baseAqi * mult));
    const pm25 = Number(Math.max(4.5, basePm25 * mult).toFixed(1));
    const tempShift = Math.sin(((dt.getHours() - 6) / 24) * Math.PI * 2) * 3.8;
    const windShift = mult < 0.75 ? 5.2 : mult > 1.05 ? -2.2 : 0.8;
    return {
      time: dt.toISOString(),
      label: i === 0 ? "Now" : dt.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
      aqi,
      pm25,
      tempC: Number((baseTemp + tempShift).toFixed(1)),
      windKmh: Number(Math.max(2.1, baseWind + windShift).toFixed(1)),
    };
  });
}

export const CITY_PRESETS: CityZonePreset[] = [
  {
    id: "slc-84101",
    city: "Salt Lake City, UT",
    areaCode: "84101 · Valley Floor",
    region: "Wasatch Basin",
    lat: 40.76,
    lon: -111.89,
    baseline: {
      aqi: 162,
      pm25: 76.4,
      pm10: 108.2,
      no2: 41.5,
      tempC: -2.4,
      humidity: 78,
      windKmh: 4.2,
      hourly: buildHourlyCurve(162, 76.4, -2.4, 4.2),
    },
  },
  {
    id: "milan-20121",
    city: "Milan, IT",
    areaCode: "20121 · Po Valley",
    region: "Lombardy Basin",
    lat: 45.46,
    lon: 9.19,
    baseline: {
      aqi: 124,
      pm25: 45.2,
      pm10: 68.5,
      no2: 36.8,
      tempC: 3.8,
      humidity: 82,
      windKmh: 5.1,
      hourly: buildHourlyCurve(124, 45.2, 3.8, 5.1),
    },
  },
  {
    id: "krakow-31000",
    city: "Krakow, PL",
    areaCode: "31-000 · Vistula Valley",
    region: "Lesser Poland",
    lat: 50.06,
    lon: 19.94,
    baseline: {
      aqi: 178,
      pm25: 98.6,
      pm10: 134.0,
      no2: 39.2,
      tempC: -4.1,
      humidity: 81,
      windKmh: 3.8,
      hourly: buildHourlyCurve(178, 98.6, -4.1, 3.8),
    },
  },
  {
    id: "denver-80202",
    city: "Denver, CO",
    areaCode: "80202 · Front Range",
    region: "Metro Basin",
    lat: 39.74,
    lon: -104.99,
    baseline: {
      aqi: 82,
      pm25: 26.8,
      pm10: 44.1,
      no2: 24.5,
      tempC: 1.5,
      humidity: 54,
      windKmh: 9.6,
      hourly: buildHourlyCurve(82, 26.8, 1.5, 9.6),
    },
  },
  {
    id: "seattle-98101",
    city: "Seattle, WA",
    areaCode: "98101 · Puget Sound",
    region: "Pacific Northwest",
    lat: 47.61,
    lon: -122.33,
    baseline: {
      aqi: 36,
      pm25: 8.6,
      pm10: 15.2,
      no2: 12.4,
      tempC: 6.4,
      humidity: 76,
      windKmh: 14.8,
      hourly: buildHourlyCurve(36, 8.6, 6.4, 14.8),
    },
  },
];

export const SCENARIO_SNAPSHOTS: Record<"good" | "moderate" | "severe", AirQualitySnapshot> = {
  good: {
    aqi: 34,
    pm25: 8.1,
    pm10: 14.4,
    no2: 11.2,
    tempC: 5.5,
    humidity: 64,
    windKmh: 16.2,
    source: "scenario",
    fetchedAt: new Date().toISOString(),
    hourly: buildHourlyCurve(34, 8.1, 5.5, 16.2),
  },
  moderate: {
    aqi: 108,
    pm25: 38.4,
    pm10: 59.0,
    no2: 31.6,
    tempC: 0.8,
    humidity: 74,
    windKmh: 6.0,
    source: "scenario",
    fetchedAt: new Date().toISOString(),
    hourly: buildHourlyCurve(108, 38.4, 0.8, 6.0),
  },
  severe: {
    aqi: 186,
    pm25: 106.5,
    pm10: 148.2,
    no2: 47.9,
    tempC: -3.6,
    humidity: 84,
    windKmh: 3.1,
    source: "scenario",
    fetchedAt: new Date().toISOString(),
    hourly: buildHourlyCurve(186, 106.5, -3.6, 3.1),
  },
};

export function getAqiTier(aqi: number): AqiTier {
  if (aqi <= 50) return "good";
  if (aqi <= 150) return "moderate";
  return "severe";
}

export function getTierMetadata(tier: AqiTier): {
  label: string;
  shortLabel: string;
  guidance: string;
  badgeColor: string;
  accentHex: string;
} {
  if (tier === "good") {
    return {
      label: "Clean Air Window",
      shortLabel: "Safe AQI",
      guidance: "Safe Air: Ideal for Cross-Ventilation & Outdoor Activity",
      badgeColor: "text-emerald-300 border-emerald-400/35 bg-emerald-500/15",
      accentHex: "#10B981",
    };
  }
  if (tier === "moderate") {
    return {
      label: "Moderate Inversion Haze",
      shortLabel: "Moderate Smog",
      guidance: "Moderate Smog: Time Outdoor Walks for Mid-Afternoon Mixing",
      badgeColor: "text-amber-300 border-amber-400/35 bg-amber-500/15",
      accentHex: "#F59E0B",
    };
  }
  return {
    label: "Severe Winter Smog Alert",
    shortLabel: "Severe Smog",
    guidance: "Severe Smog: Keep Windows Sealed & Run Filtration",
    badgeColor: "text-rose-200 border-rose-400/40 bg-rose-500/20",
    accentHex: "#EF4444",
  };
}

export const DIY_HACKS: DiyHack[] = [
  {
    id: "box-fan-merv13",
    title: "Box Fan + MERV-13 Filter Setup",
    category: "DIY Purifiers",
    costUsd: 25,
    buildTimeLabel: "10 mins",
    cadrRating: "240 CFM CADR",
    pm25ReductionPct: 64,
    summary:
      "Attach a 20×20 MERV-13 pleated furnace filter to the intake side of a standard 20-inch box fan using painter's tape and a cardboard shroud to trap ultrafine winter PM2.5.",
    materials: [
      "20-inch UL-listed box fan (2012 or newer)",
      "20×20×1 or 20×20×2 MERV-13 pleated filter",
      "Blue painter's or duct tape (1 roll)",
      "Cardboard strip for corner shroud seal",
    ],
    steps: [
      "Check the airflow arrows printed on the MERV-13 frame so they point directly into the fan intake grille.",
      "Tape all four edges of the filter securely to the rear housing with zero air bypass gaps.",
      "Cut and tape a 3-inch cardboard corner shroud on the front corners to prevent air backflow.",
      "Place 3 feet from walls in the main living room or bedroom and run on Medium speed.",
    ],
  },
  {
    id: "corsi-rosenthal-cube",
    title: "4-Filter Corsi-Rosenthal Cube",
    category: "DIY Purifiers",
    costUsd: 68,
    buildTimeLabel: "25 mins",
    cadrRating: "540 CFM CADR",
    pm25ReductionPct: 82,
    summary:
      "High-capacity multi-room DIY scrubber built with four MERV-13 filters taped into a cube base, delivering hospital-grade particulate turnover at a fraction of commercial cost.",
    materials: [
      "Four 20×20×2 MERV-13 filters",
      "20-inch box fan (top exhaust)",
      "Heavy-duty duct tape + cardboard bottom plate",
    ],
    steps: [
      "Arrange four MERV-13 filters into a square with all airflow arrows facing inward.",
      "Seal all vertical seams thoroughly from top to bottom with duct tape.",
      "Tape the fan box cardboard square across the bottom opening to create an airtight floor.",
      "Mount the box fan on top blowing upward and seal the perimeter with a cardboard shroud.",
    ],
  },
  {
    id: "draft-seal-kit",
    title: "Thermal & Smog Door-Sweep Draft Seal",
    category: "Ventilation & Sealing",
    costUsd: 16,
    buildTimeLabel: "20 mins",
    cadrRating: "38% Infiltration Cut",
    pm25ReductionPct: 28,
    summary:
      "Winter temperature inversions push fine outdoor smoke through door gaps and window sashes. Foam V-strip weatherstripping stops cold drafts and keeps indoor heat inside.",
    materials: [
      "Self-adhesive EPDM foam weatherstripping roll",
      "Under-door silicone sweep",
      "Rubbing alcohol & cloth for frame prep",
    ],
    steps: [
      "Wipe window sashes and exterior door jambs dry so adhesive bonds cleanly in cold weather.",
      "Press EPDM foam strips along the latch and hinge channels without over-compressing.",
      "Slide or screw the silicone sweep onto the bottom edge of the front and garage doors.",
    ],
  },
  {
    id: "smart-purge-protocol",
    title: "Mid-Afternoon Thermal Window Purge",
    category: "Ventilation & Sealing",
    costUsd: 0,
    buildTimeLabel: "15 mins",
    cadrRating: "CO2 Reset",
    pm25ReductionPct: 18,
    summary:
      "Avoid opening windows during stagnant morning/evening peaks. Wait for the cleaner mid-afternoon mixing window (when AQI dips) for a rapid 10-minute cross-breeze flush.",
    materials: [
      "Hourly AQI forecast check",
      "Two opposite-facing windows",
    ],
    steps: [
      "Confirm outdoor AQI is below 75 or at its daily afternoon minimum before unlatching.",
      "Open two windows on opposite sides of the home for 10 minutes to flush indoor CO2 and VOCs.",
      "Close and latch tightly before sunset when cold air sinks and traps neighborhood exhaust.",
    ],
  },
  {
    id: "range-hood-cooking",
    title: "Low-PM2.5 Winter Cooking & Exhaust Habit",
    category: "Low-Emission Habits",
    costUsd: 0,
    buildTimeLabel: "Daily Habit",
    cadrRating: "70% Peak Drop",
    pm25ReductionPct: 35,
    summary:
      "Gas burners and high-heat pan searing spike indoor PM2.5 and NO2 above severe smog levels. Shifting to back-burner exhaust or electric kettle/air-fryer cooking protects family lungs.",
    materials: [
      "Existing range hood vented outdoors (or portable DIY filter nearby)",
      "Electric kettle / induction burner / lid cover",
    ],
    steps: [
      "Switch on the kitchen exhaust fan 2 minutes before lighting the stove and run 10 minutes after.",
      "Cook on rear burners so the capture hood pulls steam and NO2 plumes efficiently.",
      "Use lids on simmering pots and offload boiling/steaming to electric appliances on high-smog days.",
    ],
  },
  {
    id: "winter-humidity-zone",
    title: "40-50% Mucociliary Humidity Balance",
    category: "Low-Emission Habits",
    costUsd: 18,
    buildTimeLabel: "5 mins",
    cadrRating: "Airway Defense",
    pm25ReductionPct: 15,
    summary:
      "Dry winter indoor air impairs airway clearance against fine particulates. Using a simple hygrometer and distilled-water evaporative moisture keeps indoor humidity between 40% and 50%.",
    materials: [
      "Digital hygrometer ($12)",
      "Evaporative wick humidifier or stovetop simmer pot (electric)",
    ],
    steps: [
      "Place the hygrometer away from exterior glass to read true room humidity.",
      "Keep humidity between 40% and 50%—never above 55% to prevent condensation on cold windows.",
      "Avoid ultrasonic misting with hard tap water, which aerosolizes mineral dust that triggers PM2.5 sensors.",
    ],
  },
];

export function calculateImpactMetrics(
  snapshot: AirQualitySnapshot,
  toggles: ActionToggles,
  profile: HouseholdProfile,
  roomSqFt: number,
  checkedHackIds: string[]
): ImpactMetrics {
  const commuteCo2Map = {
    solo_car: 0,
    ev_carpool: 2.3,
    public_transit: 3.1,
    cycling_walk: 4.2,
  };
  const commutePm25Map = {
    solo_car: 0,
    ev_carpool: 1.4,
    public_transit: 2.2,
    cycling_walk: 2.9,
  };

  const heatingCo2Map = {
    standard_gas: 0,
    heat_pump_eco: 1.6,
    no_wood_burn: 1.9,
  };
  const heatingPm25Map = {
    standard_gas: 0.2,
    heat_pump_eco: 1.5,
    no_wood_burn: 4.1,
  };

  const indoorPm25AvoidedMap = {
    sealed_diy_filter: 1.8,
    hepa_recirculate: 2.1,
    smart_window_purge: 0.9,
  };

  const householdScale = Math.max(1, Math.min(2.2, 0.7 + profile.householdSize * 0.15));
  const co2SavedKg = Number(
    (
      (commuteCo2Map[toggles.commuteMode] + heatingCo2Map[toggles.heatingAdjustment]) *
      (0.85 + profile.householdSize * 0.08)
    ).toFixed(1)
  );

  const pm25AvoidedGrams = Number(
    (
      (commutePm25Map[toggles.commuteMode] +
        heatingPm25Map[toggles.heatingAdjustment] +
        indoorPm25AvoidedMap[toggles.indoorMode] +
        checkedHackIds.length * 0.45) *
      householdScale
    ).toFixed(1)
  );

  // Indoor PM2.5 baseline vs protected
  const infiltrationFactor = toggles.indoorMode === "smart_window_purge" ? 0.68 : 0.48;
  const baselineIndoorPm25 = Number(Math.max(4, snapshot.pm25 * 0.62 + 4.2).toFixed(1));

  let filtrationEfficiency = 0.18;
  if (toggles.indoorMode === "sealed_diy_filter") filtrationEfficiency += 0.36;
  if (toggles.indoorMode === "hepa_recirculate") filtrationEfficiency += 0.44;
  if (checkedHackIds.includes("box-fan-merv13")) filtrationEfficiency += 0.18;
  if (checkedHackIds.includes("corsi-rosenthal-cube")) filtrationEfficiency += 0.26;
  if (checkedHackIds.includes("draft-seal-kit")) filtrationEfficiency += 0.1;
  if (checkedHackIds.includes("range-hood-cooking")) filtrationEfficiency += 0.08;

  // Larger rooms slightly dilute single-unit CADR unless scaled
  const roomPenalty = roomSqFt > 450 ? 0.88 : roomSqFt < 240 ? 1.08 : 1.0;
  const effectiveEfficiency = Math.min(0.88, filtrationEfficiency * roomPenalty);

  const protectedIndoorPm25 = Number(
    Math.max(2.4, snapshot.pm25 * infiltrationFactor * (1 - effectiveEfficiency) + 1.4).toFixed(1)
  );
  const reductionPct = Math.max(
    12,
    Math.min(89, Math.round(((baselineIndoorPm25 - protectedIndoorPm25) / baselineIndoorPm25) * 100))
  );

  const scoreRaw =
    52 +
    (toggles.commuteMode !== "solo_car" ? 14 : 0) +
    (toggles.commuteMode === "cycling_walk" || toggles.commuteMode === "public_transit" ? 5 : 0) +
    (toggles.heatingAdjustment !== "standard_gas" ? 12 : 0) +
    (toggles.indoorMode !== "smart_window_purge" || snapshot.aqi <= 60 ? 11 : 4) +
    Math.min(10, checkedHackIds.length * 3);

  const cleanAirScore = Math.max(38, Math.min(99, Math.round(scoreRaw)));

  return {
    co2SavedKg,
    pm25AvoidedGrams,
    cleanAirScore,
    baselineIndoorPm25,
    protectedIndoorPm25,
    reductionPct,
    cumulativeCo2SavedKg: Number((co2SavedKg * 6.5 + 8.4).toFixed(1)),
  };
}

export function buildBaselineRoutine(
  snapshot: AirQualitySnapshot,
  profile: HouseholdProfile,
  toggles: ActionToggles,
  zoneName: string
): DailyRoutinePlan {
  const tier = getAqiTier(snapshot.aqi);
  const cleanestHour = [...snapshot.hourly].sort((a, b) => a.aqi - b.aqi)[0];
  const commuteLabel =
    toggles.commuteMode === "public_transit"
      ? "rail/bus transit"
      : toggles.commuteMode === "ev_carpool"
      ? "EV carpool"
      : toggles.commuteMode === "cycling_walk"
      ? "protected side-street bike/walk route"
      : "combined cold-start trip batching";

  const sensitiveNote =
    profile.hasChildren || profile.hasSensitiveMembers
      ? "Keep children and respiratory-sensitive household members indoors during morning buildup."
      : "Avoid vigorous outdoor cardio near arterial corridors.";

  return {
    generatedBy: "baseline",
    generatedAt: new Date().toISOString(),
    summaryHeadline:
      tier === "severe"
        ? `Prioritize sealed indoor filtration in ${zoneName} while shifting essential errands to ${cleanestHour?.label ?? "2 PM"} and cutting cold-start vehicle emissions via ${commuteLabel}.`
        : tier === "moderate"
        ? `Target outdoor movement around ${cleanestHour?.label ?? "2 PM"} when atmospheric mixing improves, and run low-emission ${commuteLabel} to keep ${zoneName} particulates from climbing.`
        : `Take advantage of crisp air in ${zoneName} for natural cross-ventilation and active ${commuteLabel} while keeping winter heating lean.`,
    blocks: [
      {
        period: "Morning",
        timeWindow: "6:30 AM – 10:30 AM",
        exposureStatus: tier === "good" ? "Safe Window" : "High Exposure",
        title:
          tier === "good"
            ? "Fresh Air Morning Commute & Quick Air Exchange"
            : "Seal Bedrooms & Skip Cold-Start Engine Idling",
        outdoorGuidance:
          tier === "good"
            ? "Outdoor exercise and school walks are safe with low fine-particulate load."
            : `Morning inversion traps exhaust close to the ground (AQI ~${snapshot.aqi}). ${sensitiveNote}`,
        ventilationAdvice:
          tier === "good"
            ? "Crack bedroom windows for 10 minutes after waking to clear overnight CO2."
            : "Keep windows latched tight and run your MERV-13 box fan or HEPA unit on Medium.",
        ecoAlternative:
          toggles.commuteMode === "solo_car"
            ? "Avoid warming up your engine while parked; combine school drop-off and errands into one warm-engine trip."
            : `Use ${commuteLabel} for morning departures to prevent high-NOx cold-start exhaust.`,
        whyItMatters:
          "Cold morning engines emit up to 3× more unburned hydrocarbons and PM2.5 in the first two minutes before catalytic converters reach operating temperature.",
      },
      {
        period: "Afternoon",
        timeWindow: "12:30 PM – 4:00 PM",
        exposureStatus: tier === "severe" ? "Caution" : "Safe Window",
        title: `Mid-Day Mixing Window (${cleanestHour?.label ?? "2 PM"} Optimal)`,
        outdoorGuidance:
          tier === "severe"
            ? `Schedule brief 15-minute errands near ${cleanestHour?.label ?? "2 PM"} when AQI dips toward ${cleanestHour?.aqi ?? snapshot.aqi}; wear a snug N95/KN95 if walking near traffic.`
            : `Best window for outdoor play, brisk walks, or errands (~${cleanestHour?.aqi ?? snapshot.aqi} AQI).`,
        ventilationAdvice:
          tier === "severe"
            ? "Keep windows closed unless outdoor PM2.5 drops below 25 µg/m³; rely on kitchen hood exhaust when preparing food."
            : "Open two opposite windows for 10 minutes around peak afternoon warmth to refresh indoor air.",
        ecoAlternative:
          toggles.heatingAdjustment === "heat_pump_eco"
            ? "Pre-warm living spaces 1°C using solar/daytime efficiency before evening grid peaks."
            : "Lower thermostat 1–2°C while sunlight warms south-facing windows.",
        whyItMatters:
          "Afternoon sunlight briefly lifts the cold boundary layer, dispersing trapped valley particulates faster than morning or night hours.",
      },
      {
        period: "Evening",
        timeWindow: "5:30 PM – 10:00 PM",
        exposureStatus: tier === "good" ? "Safe Window" : "High Exposure",
        title: "Clean Cooking, Zero Wood-Smoke & Overnight Filtration",
        outdoorGuidance:
          tier === "good"
            ? "Evening conditions remain comfortable for neighborhood walks."
            : "Post-sunset cooling re-establishes the inversion lid; move workouts indoors.",
        ventilationAdvice:
          "Run kitchen range hood continuously while cooking, then set bedroom DIY MERV-13 filter on Low/Medium overnight.",
        ecoAlternative:
          toggles.heatingAdjustment === "no_wood_burn"
            ? "Skip wood fireplaces and outdoor firepits completely—one evening fire equals hundreds of vehicle miles of PM2.5."
            : "Keep indoor combustion minimal by pairing electric prep appliances with steady thermostat setbacks.",
        whyItMatters:
          "Residential wood smoke and gas cooking release concentrated ultrafine particles (<1 µm) that linger indoors overnight if unvented.",
      },
    ],
  };
}

export function buildBaselineDiyPlan(
  roomSqFt: number,
  budgetUsd: number,
  outdoorPm25: number
): DiyAdvisorPlan {
  const recommendedCube = budgetUsd >= 65 && roomSqFt >= 380;
  const targetCadrCfm = recommendedCube ? 540 : 240;
  const estimatedPm25DropPercent = recommendedCube ? 78 : 62;
  const estimatedTotalCostUsd = recommendedCube ? 68 : 25;

  return {
    generatedBy: "baseline",
    planTitle: recommendedCube
      ? "High-Turnover 4-Filter Corsi-Rosenthal Cube"
      : "Single-Filter Box Fan + MERV-13 Clean Air Room",
    targetCadrCfm,
    estimatedPm25DropPercent,
    estimatedTotalCostUsd,
    primaryRecommendation: `For a ${roomSqFt} sq ft space against ${outdoorPm25} µg/m³ outdoor PM2.5 within a $${budgetUsd} budget, building a ${
      recommendedCube ? "4-filter cube" : "20×20 MERV-13 box fan scrubber"
    } delivers ~${Math.max(3, Math.round((targetCadrCfm * 60) / (roomSqFt * 8)))} air changes per hour.`,
    materials: recommendedCube
      ? [
          "Four 20×20×2 MERV-13 pleated filters",
          "20-inch box fan",
          "Heavy-duty duct tape & cardboard base",
        ]
      : [
          "One 20×20×2 MERV-13 pleated filter",
          "20-inch box fan (UL listed)",
          "Blue painter's tape + cardboard shroud",
        ],
    steps: [
      "Align filter airflow arrows pointing directly into the fan intake grille.",
      "Seal all perimeter seams with tape so smog-laden room air cannot bypass the media.",
      "Run continuously on Medium during inversion alerts and inspect filter color every 30 days.",
    ],
    safetyNote:
      "Always use a modern thermally-protected box fan (2012 or newer) and never obstruct the rear motor hub with solid cardboard.",
  };
}

export function buildBaselineExplanation(
  req: ImpactExplanationRequest,
  snapshot: AirQualitySnapshot,
  impact: ImpactMetrics,
  zoneName: string
): ImpactExplanationResponse {
  return {
    generatedBy: "baseline",
    headline: `${req.actionTitle} cuts neighborhood emissions & indoor PM2.5 load`,
    personalExposureImpact: `In ${zoneName}'s current ${snapshot.aqi} AQI (${snapshot.pm25} µg/m³ PM2.5), this choice helps protect your household from roughly ${impact.pm25AvoidedGrams} g of inhaled or indoor particulate burden while keeping indoor levels near ${impact.protectedIndoorPm25} µg/m³.`,
    neighborhoodEmissionImpact: `Choosing lower-emission transit and clean-heating habits avoids ~${impact.co2SavedKg} kg of CO2 today and prevents nitrogen oxides (NO2) and primary soot from accumulating at street level.`,
    winterInversionInsight: `During cold winter inversions (${snapshot.tempC}°C, ${snapshot.windKmh} km/h wind), a lid of warmer air traps exhaust within the lowest few hundred meters of the basin—meaning every avoided cold-start drive and wood fire directly lowers block-level smog.`,
    nextPracticalStep:
      "Check the hourly forecast slider for the mid-afternoon dip before opening windows, and keep a MERV-13 filter running on Medium in sleeping rooms tonight.",
  };
}
