export type DataProvenance = "real" | "synthetic" | "mixed";

export type DashboardKpiId =
  | "facilities"
  | "youthCenters"
  | "dormitories"
  | "events"
  | "personnel"
  | "occupancyRate"
  | "openTickets"
  | "participants";

export type DashboardKpi = {
  id: DashboardKpiId;
  label: string;
  value: number;
  format: "number" | "percent";
  provenance: DataProvenance;
  description: string;
  sourceLabel: string;
  href: string;
};

export type NamedValue = {
  name: string;
  value: number;
  href?: string;
};

export type DormitoryOccupancyPoint = {
  name: string;
  district: string;
  capacity: number;
  currentOccupancy: number;
  emptyCapacity: number;
  occupancyRate: number;
  isSynthetic: true;
  href: string;
};

export type DashboardCharts = {
  facilitiesByDistrict: NamedValue[];
  facilitiesByType: NamedValue[];
  dormitoryOccupancy: DormitoryOccupancyPoint[];
  ticketsByStatus: NamedValue[];
  ticketsByCategory: NamedValue[];
};

export type DashboardData = {
  kpis: DashboardKpi[];
  charts: DashboardCharts;
  generatedAt: string;
};
