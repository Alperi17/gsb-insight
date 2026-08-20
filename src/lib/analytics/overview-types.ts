import type { AnalyticsProvenance } from "@/lib/analytics/types";

export type OverviewValue = {
  label: string;
  value: number;
  format?: "number" | "percent" | "decimal" | "hours";
  provenance: AnalyticsProvenance;
};

export type OverviewChartItem = {
  name: string;
  value: number;
  secondaryValue?: number;
  href?: string;
};

export type ProvinceInsight = {
  key: string;
  text: string;
  provenance: AnalyticsProvenance;
  href: string;
};

export type AnalyticsOverview = {
  facilities: {
    metrics: OverviewValue[];
    byDistrict: OverviewChartItem[];
    byType: OverviewChartItem[];
    byOwnership: OverviewChartItem[];
    byConstructionPeriod: OverviewChartItem[];
    districtDiversity: OverviewChartItem[];
    typeLeaders: Array<{ type: string; district: string; total: number; href: string }>;
    provenance: "real";
  };
  dormitories: {
    metrics: OverviewValue[];
    byDistrict: OverviewChartItem[];
    byGender: OverviewChartItem[];
    highestOccupancy: Array<{ name: string; district: string; occupancyRate: number; href: string }>;
    mostEmptyCapacity: Array<{ name: string; district: string; emptyCapacity: number; href: string }>;
    provenance: "mixed";
  };
  events: {
    metrics: OverviewValue[];
    byCategory: OverviewChartItem[];
    participantsByCategory: OverviewChartItem[];
    venueBreakdownAvailable: false;
    venueBreakdownNote: string;
    provenance: "synthetic";
  };
  sports: {
    metrics: OverviewValue[];
    byAgeGroup: OverviewChartItem[];
    byBranch: OverviewChartItem[];
    facilityDiversity: OverviewChartItem[];
    provenance: "mixed";
  };
  personnel: {
    metrics: OverviewValue[];
    byDepartment: OverviewChartItem[];
    byTitle: OverviewChartItem[];
    byDistrict: OverviewChartItem[];
    provenance: "synthetic";
  };
  support: {
    metrics: OverviewValue[];
    byCategory: OverviewChartItem[];
    byPriority: OverviewChartItem[];
    byUnit: OverviewChartItem[];
    longestResolutions: Array<{ code: string; category: string; resolutionHours: number; href: string }>;
    districtBreakdownNote: string;
    provenance: "synthetic";
  };
  insights: ProvinceInsight[];
  generatedAt: string;
};
