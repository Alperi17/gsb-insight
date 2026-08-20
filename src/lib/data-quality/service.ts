import "server-only";

import { prisma } from "@/lib/db";
import type { DataQualityGroup, DataQualityResponse } from "@/lib/data-quality/types";

const collator = new Intl.Collator("tr-TR");
const calculatedMetrics = ["Yurt boş kapasitesi", "Yurt doluluk oranı", "Etkinlik katılım oranı", "Bilgi işlem çözüm süresi"];

function sources(items: Array<{ source: string }>) {
  return [...new Set(items.map((item) => item.source))].sort(collator.compare);
}

function latest(items: Date[]) {
  if (!items.length) return null;
  return new Date(Math.max(...items.map((item) => item.getTime()))).toISOString();
}

function counts(items: Array<{ isSynthetic: boolean }>) {
  const syntheticCount = items.filter((item) => item.isSynthetic).length;
  return { count: items.length, realCount: items.length - syntheticCount, syntheticCount };
}

export async function getDataQuality(): Promise<DataQualityResponse> {
  const [facilities, dormitories, events, youthCenters, branchMetrics, personnel, supportTickets] = await Promise.all([
    prisma.facility.findMany({ select: { isSynthetic: true, source: true, updatedAt: true } }),
    prisma.dormitory.findMany({ select: { isSynthetic: true, source: true, updatedAt: true, snapshots: { orderBy: { snapshotDate: "desc" }, take: 1, select: { snapshotDate: true } } } }),
    prisma.event.findMany({ select: { isSynthetic: true, source: true, updatedAt: true } }),
    prisma.youthCenter.findMany({ select: { isSynthetic: true, source: true, updatedAt: true } }),
    prisma.sportBranchMetric.findMany({ select: { isSynthetic: true, snapshotDate: true, sportBranch: { select: { source: true } } } }),
    prisma.personnelStat.findMany({ select: { isSynthetic: true, source: true, snapshotDate: true } }),
    prisma.supportTicket.findMany({ select: { isSynthetic: true, source: true, updatedAt: true } }),
  ]);

  const groups: DataQualityGroup[] = [
    { key: "facilities", label: "Spor Tesisleri", ...counts(facilities), provenance: "real", sources: sources(facilities), lastUpdated: latest(facilities.map((item) => item.updatedAt)), description: "Tesis kayıtları Excel kaynağından eksiksiz içe aktarılmıştır.", coverage: "İlçe, tesis adı, tür, mülkiyet ve mevcut yapısal alanlar" },
    { key: "dormitories", label: "Yurtlar", ...counts(dormitories), provenance: "mixed", sources: sources(dormitories), lastUpdated: latest(dormitories.flatMap((item) => [item.updatedAt, ...item.snapshots.map((snapshot) => snapshot.snapshotDate)])), description: "Temel yurt bilgileri gerçek, güncel doluluk snapshotları deterministik sentetiktir.", coverage: "Yurt adı, ilçe, cinsiyet, kapasite ve güncel doluluk" },
    { key: "events", label: "Etkinlikler", ...counts(events), provenance: "synthetic", sources: sources(events), lastUpdated: latest(events.map((item) => item.updatedAt)), description: "Geliştirme ve demo amacıyla deterministik üretilmiş etkinlik kayıtlarıdır.", coverage: "İlçe, kategori, tarih, kontenjan, katılımcı ve durum" },
    { key: "youth", label: "Gençlik Merkezleri", ...counts(youthCenters), provenance: "synthetic", sources: sources(youthCenters), lastUpdated: latest(youthCenters.map((item) => item.updatedAt)), description: "Geliştirme ve demo amacıyla deterministik üretilmiş merkez istatistikleridir.", coverage: "İlçe, kapasite, faaliyet ve toplulaştırılmış katılımcı" },
    { key: "sports", label: "Spor Branşları", ...counts(branchMetrics), provenance: "mixed", sources: sources(branchMetrics.map((item) => item.sportBranch)), lastUpdated: latest(branchMetrics.map((item) => item.snapshotDate)), description: "Branş adları ve anonim antrenör toplamları gerçek kaynaktan; sporcu kırılımları sentetiktir.", coverage: "Branş, tesis, anonim antrenör ve yaş grubu sporcu toplamları" },
    { key: "personnel", label: "Personel", ...counts(personnel), provenance: "synthetic", sources: sources(personnel), lastUpdated: latest(personnel.map((item) => item.snapshotDate)), description: "Kişisel bilgi içermeyen deterministik ve toplulaştırılmış personel istatistikleridir.", coverage: "Birim, ilçe, unvan ve personel sayısı" },
    { key: "support", label: "Bilgi İşlem Talepleri", ...counts(supportTickets), provenance: "synthetic", sources: sources(supportTickets), lastUpdated: latest(supportTickets.map((item) => item.updatedAt)), description: "Destek kayıtları sentetiktir; ilçe analiz kırılımı ayrıca sabit seed ile hesaplanır.", coverage: "Birim, kategori, öncelik, durum, tarihler ve çözüm süresi" },
  ];
  const totalRecords = groups.reduce((sum, group) => sum + group.count, 0);
  const realRecords = groups.reduce((sum, group) => sum + group.realCount, 0);
  const syntheticRecords = groups.reduce((sum, group) => sum + group.syntheticCount, 0);

  return {
    summary: { totalGroups: groups.length, totalRecords, realRecords, syntheticRecords, calculatedMetricTypes: calculatedMetrics.length },
    groups,
    calculatedMetrics,
    generatedAt: new Date().toISOString(),
  };
}
