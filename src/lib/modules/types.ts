export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type SelectOption = {
  key?: string | number;
  label: string;
  value: string;
};

export type ModuleResponse<TItem, TFilters, TChart> = {
  items: TItem[];
  filters: TFilters;
  chart: TChart;
  pagination: PaginationMeta;
};
