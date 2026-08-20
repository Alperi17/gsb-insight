export const importGroupKeys = [
  "facilities",
  "dormitories",
  "events",
  "youthCenters",
  "sportBranches",
  "personnel",
  "supportTickets",
] as const;

export type ImportGroupKey = (typeof importGroupKeys)[number];
export type ImportValue = string | number | Date | null;
export type ImportRecord = Record<string, ImportValue>;

export type ImportIssue = {
  row: number;
  column: string;
  reason: string;
  severity?: "error" | "warning";
};

export type ImportColumn = {
  key: string;
  label: string;
  aliases: string[];
  type: "text" | "integer" | "date" | "gender" | "eventStatus" | "ticketStatus" | "ticketPriority";
  required?: boolean;
};

export type ImportGroupDefinition = {
  key: ImportGroupKey;
  label: string;
  matchLabel: string;
  columns: ImportColumn[];
};

export type ParsedImport = {
  fileName: string;
  headers: string[];
  records: ImportRecord[];
  issues: ImportIssue[];
  missingColumns: string[];
  extraColumns: string[];
  blockedColumns: string[];
  totalRows: number;
};

export type ImportPreview = ParsedImport & {
  group: ImportGroupKey;
  groupLabel: string;
  validRows: number;
  invalidRows: number;
  insertRows: number;
  updateRows: number;
  previewRows: Array<Record<string, string | number | null>>;
  expectedColumns: Array<{ key: string; label: string; required: boolean }>;
};

export type ImportResult = {
  historyId: number;
  insertedRows: number;
  updatedRows: number;
  skippedRows: number;
  errorRows: number;
  totalRows: number;
  issues: ImportIssue[];
};
