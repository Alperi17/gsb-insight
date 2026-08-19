export type DormitoryOccupancyMetrics = {
  emptyCapacity: number;
  occupancyRate: number;
};

export function calculateDormitoryOccupancyMetrics(
  totalCapacity: number,
  currentOccupancy: number,
): DormitoryOccupancyMetrics {
  if (!Number.isInteger(totalCapacity) || totalCapacity <= 0) {
    throw new Error("Toplam kapasite pozitif bir tam sayı olmalıdır.");
  }

  if (
    !Number.isInteger(currentOccupancy) ||
    currentOccupancy < 0 ||
    currentOccupancy > totalCapacity
  ) {
    throw new Error("Güncel doluluk kapasite sınırları içinde olmalıdır.");
  }

  return {
    emptyCapacity: totalCapacity - currentOccupancy,
    occupancyRate: (currentOccupancy / totalCapacity) * 100,
  };
}
