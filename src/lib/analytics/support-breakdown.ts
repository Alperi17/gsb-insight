import { TicketStatus } from "@/generated/prisma/enums";

export const SUPPORT_BREAKDOWN_SEED = "gsb-insight-support-district-v1";
export const SUPPORT_DISTRICTS = ["Merkez", "Biga", "Bozcaada", "Gelibolu", "Lapseki", "Çan", "Ayvacık", "Bayramiç", "Yenice", "Eceabat", "Ezine", "Gökçeada"] as const;

const districtWeights: Record<(typeof SUPPORT_DISTRICTS)[number], number> = {
  Merkez: 4.8,
  Biga: 2.4,
  Bozcaada: 0.7,
  Gelibolu: 1.9,
  Lapseki: 1.1,
  Çan: 1.6,
  Ayvacık: 1.1,
  Bayramiç: 1,
  Yenice: 0.9,
  Eceabat: 0.8,
  Ezine: 1.2,
  Gökçeada: 0.7,
};

type SupportTicketInput = {
  code: string;
  status: TicketStatus;
  openedAt: Date;
  resolvedAt: Date | null;
};

export type SyntheticSupportDistrict = {
  district: string;
  total: number;
  open: number;
  completed: number;
  averageResolutionHours: number | null;
  isSynthetic: true;
};

function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function round(value: number, digits = 1) {
  const multiplier = 10 ** digits;
  return Math.round(value * multiplier) / multiplier;
}

function buildQuotas(total: number, seed: string) {
  if (total <= 0) return Object.fromEntries(SUPPORT_DISTRICTS.map((district) => [district, 0]));
  const minimum = total >= SUPPORT_DISTRICTS.length ? 1 : 0;
  const remaining = total - minimum * SUPPORT_DISTRICTS.length;
  const scored = SUPPORT_DISTRICTS.map((district) => ({
    district,
    score: districtWeights[district] * (0.9 + (hash(`${seed}:${district}`) % 201) / 1000),
  }));
  const scoreTotal = scored.reduce((sum, item) => sum + item.score, 0);
  const allocations = scored.map((item) => {
    const exact = scoreTotal ? remaining * item.score / scoreTotal : 0;
    return { ...item, quota: minimum + Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  const missing = total - allocations.reduce((sum, item) => sum + item.quota, 0);
  allocations.sort((a, b) => b.remainder - a.remainder || hash(`${seed}:tie:${a.district}`) - hash(`${seed}:tie:${b.district}`));
  for (let index = 0; index < missing; index += 1) allocations[index].quota += 1;
  return Object.fromEntries(allocations.map((item) => [item.district, item.quota]));
}

export function buildSyntheticSupportBreakdown(tickets: SupportTicketInput[], seed = SUPPORT_BREAKDOWN_SEED): SyntheticSupportDistrict[] {
  const quotas = buildQuotas(tickets.length, seed);
  const orderedTickets = [...tickets].sort((a, b) => hash(`${seed}:${a.code}`) - hash(`${seed}:${b.code}`) || a.code.localeCompare(b.code));
  let offset = 0;

  return SUPPORT_DISTRICTS.map((district) => {
    const districtTickets = orderedTickets.slice(offset, offset + quotas[district]);
    offset += quotas[district];
    const resolvedHours = districtTickets.flatMap((ticket) => ticket.resolvedAt ? [(ticket.resolvedAt.getTime() - ticket.openedAt.getTime()) / 3_600_000] : []);
    return {
      district,
      total: districtTickets.length,
      open: districtTickets.filter((ticket) => ticket.status === TicketStatus.ACIK || ticket.status === TicketStatus.ISLEMDE).length,
      completed: districtTickets.filter((ticket) => ticket.status === TicketStatus.COZULDU || ticket.status === TicketStatus.KAPANDI).length,
      averageResolutionHours: resolvedHours.length ? round(resolvedHours.reduce((sum, value) => sum + value, 0) / resolvedHours.length) : null,
      isSynthetic: true,
    };
  });
}
