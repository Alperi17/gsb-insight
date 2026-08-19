import type { NamedValue } from "@/lib/dashboard/types";
import type { ModuleResponse, SelectOption } from "@/lib/modules/types";
import type { SortOrder } from "@/lib/modules/sorting";

export type DormitoryQuery = { search: string; district: string; gender: string; page: number; pageSize: number; sort: string; order: SortOrder };
export type DormitoryRow = {
  id: number;
  name: string;
  district: string;
  gender: string;
  capacity: number;
  currentOccupancy: number;
  emptyCapacity: number;
  occupancyRate: number;
  capacityIsSynthetic: boolean;
  occupancyIsSynthetic: boolean;
};
export type DormitoryFilters = { districts: SelectOption[]; genders: SelectOption[] };
export type DormitoryResponse = ModuleResponse<DormitoryRow, DormitoryFilters, NamedValue[]>;
