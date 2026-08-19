import type { SelectOption } from "@/lib/modules/types";

export function deduplicateSelectOptions<T extends SelectOption>(options: T[]): T[] {
  const uniqueOptions = new Map<string, T>();

  for (const option of options) {
    if (!uniqueOptions.has(option.value)) {
      uniqueOptions.set(option.value, option);
    }
  }

  return [...uniqueOptions.values()];
}
