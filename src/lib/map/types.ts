import type { SelectOption } from "@/lib/modules/types";

export type MapEntityType = "facility" | "dormitory" | "youth-center";
export type LocationSource = "ADDRESS_GEOCODED" | "DISTRICT_CENTER" | "NONE";
export type LocationAccuracy = "exact" | "district" | "unresolved";

export type MapQuery = {
  search: string;
  district: string;
  type: MapEntityType | "";
  facilityType: string;
  gender: string;
};

export type MapMarker = {
  key: string;
  id: number;
  entityType: MapEntityType;
  name: string;
  district: string;
  category: string;
  address: string | null;
  dataSource: string;
  latitude: number | null;
  longitude: number | null;
  locationSource: LocationSource;
  locationAccuracy: LocationAccuracy;
  locationLabel: string;
  locationDetail: string;
  locationSourceUrl: string | null;
  verificationMethod: string;
  isSynthetic: boolean;
  detailHref: string;
  facts: { label: string; value: string }[];
};

export type MapResponse = {
  items: MapMarker[];
  filters: {
    districts: SelectOption[];
    facilityTypes: SelectOption[];
    genders: SelectOption[];
    entityTypes: SelectOption[];
  };
  summary: {
    total: number;
    mapped: number;
    exact: number;
    approximate: number;
    unavailable: number;
  };
  legend: {
    source: LocationSource;
    accuracy: LocationAccuracy;
    label: string;
  }[];
};
