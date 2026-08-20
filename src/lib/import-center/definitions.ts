import type { ImportColumn, ImportGroupDefinition, ImportGroupKey } from "@/lib/import-center/types";

const column = (key: string, label: string, aliases: string[], type: ImportColumn["type"] = "text", required = true): ImportColumn => ({ key, label, aliases: [label, ...aliases], type, required });

export const importDefinitions: Record<ImportGroupKey, ImportGroupDefinition> = {
  facilities: {
    key: "facilities", label: "Spor Tesisleri", matchLabel: "Sıra No",
    columns: [
      column("sequenceNumber", "SIRA NO", ["SIRA NUMARASI"], "integer"),
      column("district", "İLÇE", []), column("name", "TESİS ADI", ["TESIS ADI"]),
      column("address", "ADRES", [], "text", false), column("blockNumber", "ADA NO", [], "text", false),
      column("parcelNumber", "PARSEL NO", [], "text", false), column("facilityType", "TESİS TÜRÜ", ["TESIS TURU"]),
      column("constructionYear", "YAPIM YILI", [], "integer", false), column("appraisedValue", "RAYİÇ BEDEL", ["RAYIC BEDEL"], "text", false),
      column("ownership", "MÜLKİYET", ["MULKIYET"], "text", false), column("owner", "MAL SAHİBİ", ["MAL SAHIBI"], "text", false),
      column("allocationStartDate", "TAHSİSİN BAŞLAMA TARİHİ", ["TAHSISIN BASLAMA TARIHI"], "date", false),
      column("allocationDuration", "TAHSİS SÜRESİ", ["TAHSIS SURESI"], "text", false),
      column("allocationEndDate", "TAHSİSİN BİTİM TARİHİ", ["TAHSISIN BITIM TARIHI"], "date", false),
      column("operatingInstitution", "KULLANAN KURUM", [], "text", false),
    ],
  },
  dormitories: {
    key: "dormitories", label: "Yurtlar", matchLabel: "Yurt Adı",
    columns: [column("name", "YURT ADI", []), column("district", "İLÇE", []), column("gender", "CİNSİYET", ["CINSIYET"], "gender"), column("capacity", "TOPLAM KAPASİTE", ["KAPASİTE", "OGRENCI KAPASITESI"], "integer")],
  },
  events: {
    key: "events", label: "Etkinlikler", matchLabel: "Kod",
    columns: [column("code", "KOD", ["ETKİNLİK KODU"]), column("title", "ETKİNLİK ADI", ["BAŞLIK"]), column("district", "İLÇE", []), column("category", "KATEGORİ", ["ETKİNLİK TÜRÜ"]), column("eventDate", "BAŞLANGIÇ TARİHİ", ["ETKİNLİK TARİHİ", "TARİH"], "date"), column("endDate", "BİTİŞ TARİHİ", [], "date", false), column("status", "DURUM", [], "eventStatus"), column("capacity", "KONTENJAN", ["KAPASİTE"], "integer"), column("participantCount", "KATILIMCI", ["KATILIMCI SAYISI"], "integer")],
  },
  youthCenters: {
    key: "youthCenters", label: "Gençlik Merkezleri", matchLabel: "Kod",
    columns: [column("code", "KOD", ["MERKEZ KODU"]), column("name", "MERKEZ ADI", ["GENÇLİK MERKEZİ"]), column("district", "İLÇE", []), column("activeMemberCount", "AKTİF ÜYE", ["AKTİF ÜYE SAYISI"], "integer"), column("activityRoomCount", "FAALİYET ODASI", ["FAALİYET ODASI SAYISI"], "integer"), column("capacity", "KAPASİTE", [], "integer"), column("activityCount", "FAALİYET SAYISI", [], "integer"), column("participantCount", "TOPLAM KATILIMCI", ["KATILIMCI SAYISI"], "integer")],
  },
  sportBranches: {
    key: "sportBranches", label: "Spor Branşları", matchLabel: "Branş",
    columns: [column("name", "BRANŞ", ["BRANŞ ADI", "SPOR BRANŞI"]), column("coachCount", "ANTRENÖR SAYISI", ["ANTRENOR SAYISI"], "integer")],
  },
  personnel: {
    key: "personnel", label: "Personel", matchLabel: "Birim + Tarih",
    columns: [column("department", "BİRİM", ["BIRIM"]), column("district", "İLÇE", []), column("title", "UNVAN", []), column("employeeCount", "PERSONEL SAYISI", [], "integer"), column("snapshotDate", "TARİH", ["RAPOR TARİHİ"], "date")],
  },
  supportTickets: {
    key: "supportTickets", label: "Bilgi İşlem Talepleri", matchLabel: "Kod",
    columns: [column("code", "KOD", ["TALEP KODU"]), column("unit", "BİRİM", ["BIRIM"]), column("category", "KATEGORİ", []), column("priority", "ÖNCELİK", ["ONCELIK"], "ticketPriority"), column("status", "DURUM", [], "ticketStatus"), column("openedAt", "OLUŞTURULMA TARİHİ", ["AÇILIŞ TARİHİ"], "date"), column("resolvedAt", "TAMAMLANMA TARİHİ", ["ÇÖZÜM TARİHİ"], "date", false)],
  },
};

export const importGroupList = Object.values(importDefinitions).map(({ key, label, columns }) => ({ key, label, columns: columns.map(({ key: columnKey, label: columnLabel, required }) => ({ key: columnKey, label: columnLabel, required: Boolean(required) })) }));
