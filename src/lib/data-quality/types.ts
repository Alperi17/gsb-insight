export type DataQualityProvenance = "real" | "synthetic" | "mixed" | "calculated";

export type DataQualityGroup = {
  key: string;
  label: string;
  count: number;
  realCount: number;
  syntheticCount: number;
  provenance: DataQualityProvenance;
  sources: string[];
  lastUpdated: string | null;
  description: string;
  coverage: string;
};

export type DataQualitySummary = {
  totalGroups: number;
  totalRecords: number;
  realRecords: number;
  syntheticRecords: number;
  calculatedMetricTypes: number;
};

export type DataQualityResponse = {
  summary: DataQualitySummary;
  groups: DataQualityGroup[];
  calculatedMetrics: string[];
  generatedAt: string;
};
