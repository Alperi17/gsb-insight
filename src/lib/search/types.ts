export type SearchGroupType =
  | "facilities"
  | "dormitories"
  | "events"
  | "youthCenters"
  | "sportBranches"
  | "personnel"
  | "supportTickets";

export type GlobalSearchItem = {
  type: SearchGroupType;
  id: number;
  title: string;
  subtitle: string;
  href: string;
  isSynthetic: boolean;
};

export type GlobalSearchGroup = {
  type: SearchGroupType;
  label: string;
  total: number;
  viewAllHref: string;
  items: GlobalSearchItem[];
};

export type GlobalSearchResponse = {
  query: string;
  minimumQueryLength: number;
  total: number;
  groups: GlobalSearchGroup[];
};
