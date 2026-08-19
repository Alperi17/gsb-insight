import type { NamedValue } from "@/lib/dashboard/types";
import type { ModuleResponse, SelectOption } from "@/lib/modules/types";
import type { SortOrder } from "@/lib/modules/sorting";

export type FacilityQuery = {
  search: string;
  district: string;
  type: string;
  ownership: string;
  yearFrom?: number;
  yearTo?: number;
  page: number;
  pageSize: number;
  sort: string;
  order: SortOrder;
};

export type FacilityRow = {
  id: number;
  sequenceNumber: number;
  name: string;
  district: string;
  facilityType: string;
  constructionYear: number | null;
  ownership: string | null;
  operatingInstitution: string | null;
  isSynthetic: boolean;
};

export type FacilityFilterOptions = {
  districts: SelectOption[];
  types: SelectOption[];
  ownerships: SelectOption[];
  minimumYear: number | null;
  maximumYear: number | null;
};

export type FacilityResponse = ModuleResponse<FacilityRow, FacilityFilterOptions, NamedValue[]>;

export type FacilityDetail = {
  id: number;
  sequenceNumber: number;
  name: string;
  district: string;
  facilityType: string;
  address: string | null;
  constructionYear: number | null;
  ownership: string | null;
  owner: string | null;
  blockNumber: string | null;
  parcelNumber: string | null;
  allocationStartDate: string | null;
  allocationDuration: string | null;
  allocationEndDate: string | null;
  operatingInstitution: string | null;
  source: string;
  isSynthetic: boolean;
  sportBranches: {
    id: number;
    name: string;
    athleteCount: number;
    metricIsSynthetic: boolean;
  }[];
};
