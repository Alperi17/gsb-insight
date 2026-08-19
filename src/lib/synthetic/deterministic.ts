export const SYNTHETIC_SEED = "gsb-insight-2026-08-10-v1";
export const SYNTHETIC_SNAPSHOT_DATE = new Date("2026-08-10T00:00:00.000Z");

function hashText(value: string): number {
  let hash = 0x811c9dc5;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return hash >>> 0;
}

export function deterministicInteger(
  key: string,
  minimum: number,
  maximum: number,
): number {
  if (maximum < minimum) {
    throw new Error("Geçersiz deterministik sayı aralığı.");
  }

  const range = maximum - minimum + 1;
  return minimum + (hashText(`${SYNTHETIC_SEED}:${key}`) % range);
}

export function generateDormitoryOccupancy(
  dormitoryName: string,
  capacity: number,
): number {
  const occupancyBasisPoints = deterministicInteger(
    `dormitory:${dormitoryName}:${capacity}`,
    7800,
    9600,
  );

  return Math.min(capacity, Math.round((capacity * occupancyBasisPoints) / 10000));
}
