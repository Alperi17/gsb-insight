export type AnalyticsProvenance = "real" | "synthetic" | "mixed" | "unavailable";
export type AnalyticsFormat = "number" | "percent" | "hours";

export type DistrictMetrics = {
  district: string;
  facilities: { total: number; typeDiversity: number };
  dormitories: { total: number; capacity: number; currentOccupancy: number; averageOccupancyRate: number };
  events: { total: number; capacity: number; participants: number; averageParticipationRate: number };
  youthCenters: { total: number; capacity: number; activities: number; participants: number };
  sportBranches: { diversity: number; coaches: number; athletes: number };
  personnel: { total: number };
};

export type ComparisonMetric = {
  key: string;
  label: string;
  format: AnalyticsFormat;
  provenance: AnalyticsProvenance;
  values: Record<string, number | null>;
};

export type ComparisonSection = {
  key: string;
  label: string;
  metrics: ComparisonMetric[];
};

export type AnalyticsCharts = {
  facilities: Array<{ district: string; total: number; href: string }>;
  dormitories: Array<{ district: string; capacity: number; currentOccupancy: number; href: string }>;
  events: Array<{ district: string; participants: number; href: string }>;
  sportBranches: Array<{ district: string; diversity: number; coaches: number; href: string }>;
  personnel: Array<{ district: string; total: number; href: string }>;
};

export type AnalyticsInsight = {
  key: string;
  text: string;
  provenance: AnalyticsProvenance;
};

export type SupportTicketCoverage = {
  districtBreakdownAvailable: true;
  reason: string;
  generationSeed: string;
  syntheticDistrictTotal: number;
  districtBreakdown: Array<{
    district: string;
    total: number;
    open: number;
    completed: number;
    averageResolutionHours: number | null;
    isSynthetic: true;
  }>;
  selectedDistrictBreakdown: Array<{
    district: string;
    total: number;
    open: number;
    completed: number;
    averageResolutionHours: number | null;
    isSynthetic: true;
  }>;
  provinceTotals: {
    total: number;
    open: number;
    completed: number;
    averageResolutionHours: number | null;
  };
};

export type AnalyticsSummaryItem = {
  key: string;
  label: string;
  value: number | null;
  format: AnalyticsFormat;
  provenance: AnalyticsProvenance;
  scope?: "province";
};

export type AnalyticsDataSource = {
  key: string;
  label: string;
  sources: string[];
  provenance: AnalyticsProvenance;
  note: string;
};

export type DistrictAnalyticsResponse = {
  availableDistricts: string[];
  selectedDistricts: string[];
  districts: DistrictMetrics[];
  comparisonSections: ComparisonSection[];
  charts: AnalyticsCharts;
  insights: AnalyticsInsight[];
  supportTickets: SupportTicketCoverage;
  summary: AnalyticsSummaryItem[];
  dataSources: AnalyticsDataSource[];
  generatedAt: string;
};
