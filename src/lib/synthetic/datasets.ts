import {
  EventStatus,
  TicketPriority,
  TicketStatus,
} from "@/generated/prisma/enums";
import {
  deterministicInteger,
  SYNTHETIC_SEED,
  SYNTHETIC_SNAPSHOT_DATE,
} from "@/lib/synthetic/deterministic";

const DISTRICTS = [
  "Merkez",
  "Ayvacık",
  "Bayramiç",
  "Biga",
  "Bozcaada",
  "Çan",
  "Eceabat",
  "Ezine",
  "Gelibolu",
  "Gökçeada",
  "Lapseki",
  "Yenice",
] as const;

const EVENT_CATEGORIES = ["Spor", "Gençlik", "Kültür", "Eğitim"] as const;
const EVENT_STATUSES = [
  EventStatus.PLANLANDI,
  EventStatus.TAMAMLANDI,
  EventStatus.TAMAMLANDI,
  EventStatus.TAMAMLANDI,
] as const;

export function buildYouthCenters() {
  return DISTRICTS.map((district, index) => ({
    code: `GM-${String(index + 1).padStart(2, "0")}`,
    name: `${district} Gençlik Merkezi`,
    district,
    activeMemberCount: deterministicInteger(`youth:${district}:members`, 420, 2800),
    activityRoomCount: deterministicInteger(`youth:${district}:rooms`, 4, 14),
    isSynthetic: true,
    source: "Deterministik sentetik MVP verisi",
  }));
}

export function buildEvents() {
  return Array.from({ length: 24 }, (_, index) => {
    const district = DISTRICTS[index % DISTRICTS.length];
    const category = EVENT_CATEGORIES[index % EVENT_CATEGORIES.length];
    const month = index % 12;
    const day = 5 + deterministicInteger(`event:${index}:day`, 0, 20);

    return {
      code: `ETK-${String(index + 1).padStart(3, "0")}`,
      title: `${district} ${category} Faaliyeti ${Math.floor(index / 12) + 1}`,
      district,
      category,
      eventDate: new Date(Date.UTC(2026, month, day)),
      status: EVENT_STATUSES[index % EVENT_STATUSES.length],
      participantCount: deterministicInteger(`event:${index}:participants`, 35, 620),
      isSynthetic: true,
      source: "Deterministik sentetik MVP verisi",
    };
  });
}

export function buildPersonnelStats() {
  const departments = [
    "Spor Hizmetleri",
    "Gençlik Hizmetleri",
    "Yurt Hizmetleri",
    "Personel",
    "Mali İşler",
    "Bilgi İşlem",
    "Destek Hizmetleri",
  ];

  return departments.map((department) => ({
    department,
    employeeCount: deterministicInteger(`personnel:${department}`, 12, 68),
    snapshotDate: SYNTHETIC_SNAPSHOT_DATE,
    generationSeed: SYNTHETIC_SEED,
    isSynthetic: true,
    source: "Deterministik sentetik MVP verisi",
  }));
}

export function buildSupportTickets() {
  const categories = ["Donanım", "Yazılım", "Ağ", "Hesap Erişimi"] as const;
  const priorities = [
    TicketPriority.DUSUK,
    TicketPriority.NORMAL,
    TicketPriority.NORMAL,
    TicketPriority.YUKSEK,
    TicketPriority.KRITIK,
  ] as const;
  const statuses = [
    TicketStatus.ACIK,
    TicketStatus.ISLEMDE,
    TicketStatus.COZULDU,
    TicketStatus.KAPANDI,
  ] as const;

  return Array.from({ length: 32 }, (_, index) => {
    const openedAt = new Date(Date.UTC(2026, index % 8, 2 + (index % 24)));
    const status = statuses[index % statuses.length];
    const isResolved = status === TicketStatus.COZULDU || status === TicketStatus.KAPANDI;

    return {
      code: `BT-${String(index + 1).padStart(4, "0")}`,
      category: categories[index % categories.length],
      priority: priorities[index % priorities.length],
      status,
      openedAt,
      resolvedAt: isResolved
        ? new Date(openedAt.getTime() + deterministicInteger(`ticket:${index}:hours`, 4, 72) * 3_600_000)
        : null,
      generationSeed: SYNTHETIC_SEED,
      isSynthetic: true,
      source: "Deterministik sentetik MVP verisi",
    };
  });
}
