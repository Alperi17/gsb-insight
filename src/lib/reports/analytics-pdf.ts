import "server-only";

import path from "node:path";

import PDFDocument from "pdfkit";

import { formatAnalyticsValue } from "@/lib/analytics/format";
import type { AnalyticsProvenance, DistrictAnalyticsResponse } from "@/lib/analytics/types";

const PAGE = { width: 595.28, height: 841.89, margin: 42 };
const COLORS = {
  ink: "#0f172a",
  muted: "#64748b",
  line: "#e2e8f0",
  pale: "#f8fafc",
  blue: "#1d4ed8",
  blueSoft: "#dbeafe",
  red: "#b91c1c",
  green: "#047857",
  amber: "#b45309",
  white: "#ffffff",
};
const FONT_REGULAR = path.join(process.cwd(), "src", "assets", "fonts", "NotoSans-Regular.ttf");
const FONT_SEMIBOLD = path.join(process.cwd(), "src", "assets", "fonts", "NotoSans-SemiBold.ttf");
const GSB_LOGO = path.join(process.cwd(), "public", "gsb-logo.png");
const dateFormatter = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" });

type PdfDoc = InstanceType<typeof PDFDocument>;
type ChartDatum = { district: string } & Record<string, number | string>;
type ChartSeries = { key: string; label: string; color: string };

function ensureSpace(doc: PdfDoc, height: number) {
  if (doc.y + height > PAGE.height - 58) doc.addPage();
}

function sectionTitle(doc: PdfDoc, number: string, title: string, description?: string) {
  ensureSpace(doc, description ? 58 : 38);
  doc.x = PAGE.margin;
  doc.font("Noto-Semibold").fontSize(8).fillColor(COLORS.blue).text(number.toUpperCase());
  doc.moveDown(0.25).font("Noto-Semibold").fontSize(17).fillColor(COLORS.ink).text(title);
  if (description) doc.moveDown(0.25).font("Noto-Regular").fontSize(8.5).fillColor(COLORS.muted).text(description, { lineGap: 2 });
  doc.moveDown(0.8);
}

function provenanceLabel(provenance: AnalyticsProvenance) {
  if (provenance === "real") return "GERÇEK";
  if (provenance === "synthetic") return "SENTETİK";
  if (provenance === "mixed") return "GERÇEK + SENTETİK";
  return "İLÇE KIRILIMI YOK";
}

function provenanceColor(provenance: AnalyticsProvenance) {
  if (provenance === "real") return COLORS.green;
  if (provenance === "synthetic") return COLORS.muted;
  if (provenance === "mixed") return COLORS.amber;
  return COLORS.red;
}

function drawKpis(doc: PdfDoc, analytics: DistrictAnalyticsResponse) {
  const columns = 3;
  const gap = 8;
  const width = (PAGE.width - PAGE.margin * 2 - gap * (columns - 1)) / columns;
  const height = 59;
  const startY = doc.y;

  analytics.summary.forEach((item, index) => {
    const x = PAGE.margin + (index % columns) * (width + gap);
    const y = startY + Math.floor(index / columns) * (height + gap);
    doc.roundedRect(x, y, width, height, 4).fillAndStroke(COLORS.pale, COLORS.line);
    doc.font("Noto-Regular").fontSize(7.5).fillColor(COLORS.muted).text(item.label, x + 10, y + 9, { width: width - 20, height: 14, ellipsis: true });
    doc.font("Noto-Semibold").fontSize(15).fillColor(COLORS.ink).text(formatAnalyticsValue(item.value, item.format), x + 10, y + 25, { width: width - 20 });
    doc.font("Noto-Semibold").fontSize(5.7).fillColor(provenanceColor(item.provenance)).text(provenanceLabel(item.provenance), x + 10, y + 48, { width: width - 20 });
  });
  doc.y = startY + Math.ceil(analytics.summary.length / columns) * (height + gap) + 10;
}

function drawComparisonTable(doc: PdfDoc, analytics: DistrictAnalyticsResponse) {
  const firstColumn = 216;
  const districtWidth = (PAGE.width - PAGE.margin * 2 - firstColumn) / analytics.selectedDistricts.length;
  const tableWidth = firstColumn + districtWidth * analytics.selectedDistricts.length;

  const header = () => {
    const y = doc.y;
    doc.rect(PAGE.margin, y, tableWidth, 24).fill(COLORS.ink);
    doc.font("Noto-Semibold").fontSize(7).fillColor(COLORS.white).text("METRİK", PAGE.margin + 8, y + 8, { width: firstColumn - 16 });
    analytics.selectedDistricts.forEach((district, index) => {
      doc.text(district.toLocaleUpperCase("tr-TR"), PAGE.margin + firstColumn + index * districtWidth + 4, y + 8, { width: districtWidth - 8, align: "right" });
    });
    doc.y = y + 24;
  };

  header();
  for (const section of analytics.comparisonSections) {
    ensureSpace(doc, 27 + section.metrics.length * 22);
    if (doc.y < PAGE.margin + 5) header();
    const sectionY = doc.y;
    doc.rect(PAGE.margin, sectionY, tableWidth, 22).fill(COLORS.blueSoft);
    doc.font("Noto-Semibold").fontSize(7).fillColor(COLORS.blue).text(section.label.toLocaleUpperCase("tr-TR"), PAGE.margin + 8, sectionY + 7, { width: tableWidth - 16 });
    doc.y = sectionY + 22;

    for (const metric of section.metrics) {
      ensureSpace(doc, 26);
      if (doc.y < PAGE.margin + 5) header();
      const y = doc.y;
      doc.rect(PAGE.margin, y, tableWidth, 24).fillAndStroke(COLORS.white, COLORS.line);
      doc.font("Noto-Regular").fontSize(7.2).fillColor(COLORS.ink).text(metric.label, PAGE.margin + 8, y + 7, { width: firstColumn - 84, ellipsis: true });
      doc.font("Noto-Semibold").fontSize(5.3).fillColor(provenanceColor(metric.provenance)).text(provenanceLabel(metric.provenance), PAGE.margin + firstColumn - 78, y + 8, { width: 70, align: "right" });
      analytics.selectedDistricts.forEach((district, index) => {
        doc.font("Noto-Semibold").fontSize(7.2).fillColor(metric.values[district] === null ? COLORS.muted : COLORS.ink).text(formatAnalyticsValue(metric.values[district] ?? null, metric.format), PAGE.margin + firstColumn + index * districtWidth + 4, y + 7, { width: districtWidth - 8, align: "right" });
      });
      doc.y = y + 24;
    }
  }
  doc.y += 16;
}

function drawBarChart(doc: PdfDoc, title: string, description: string, data: ChartDatum[], series: ChartSeries[]) {
  ensureSpace(doc, 238);
  const x = PAGE.margin;
  const y = doc.y;
  const width = PAGE.width - PAGE.margin * 2;
  const height = 218;
  doc.roundedRect(x, y, width, height, 4).fillAndStroke(COLORS.white, COLORS.line);
  doc.font("Noto-Semibold").fontSize(11).fillColor(COLORS.ink).text(title, x + 14, y + 12, { width: width - 28 });
  doc.font("Noto-Regular").fontSize(7.2).fillColor(COLORS.muted).text(description, x + 14, y + 29, { width: width - 28 });

  const plot = { x: x + 42, y: y + 58, width: width - 62, height: 120 };
  const maxValue = Math.max(1, ...data.flatMap((item) => series.map((entry) => Number(item[entry.key]))));
  for (let line = 0; line <= 4; line += 1) {
    const lineY = plot.y + plot.height - (line / 4) * plot.height;
    doc.moveTo(plot.x, lineY).lineTo(plot.x + plot.width, lineY).lineWidth(0.5).stroke(COLORS.line);
    doc.font("Noto-Regular").fontSize(6).fillColor(COLORS.muted).text(formatAnalyticsValue(Math.round(maxValue * line / 4), "number"), x + 4, lineY - 3, { width: 32, align: "right" });
  }

  const groupWidth = plot.width / Math.max(1, data.length);
  const barGap = 3;
  const barWidth = Math.min(34, Math.max(8, (groupWidth - 16 - barGap * (series.length - 1)) / series.length));
  data.forEach((item, itemIndex) => {
    const barsWidth = series.length * barWidth + (series.length - 1) * barGap;
    const startX = plot.x + itemIndex * groupWidth + (groupWidth - barsWidth) / 2;
    series.forEach((entry, seriesIndex) => {
      const value = Number(item[entry.key]);
      const barHeight = value / maxValue * plot.height;
      doc.rect(startX + seriesIndex * (barWidth + barGap), plot.y + plot.height - barHeight, barWidth, barHeight).fill(entry.color);
    });
    doc.font("Noto-Regular").fontSize(6.5).fillColor(COLORS.muted).text(item.district, plot.x + itemIndex * groupWidth + 2, plot.y + plot.height + 8, { width: groupWidth - 4, align: "center", ellipsis: true });
  });

  let legendX = x + 14;
  series.forEach((entry) => {
    doc.circle(legendX + 3, y + height - 15, 3).fill(entry.color);
    doc.font("Noto-Regular").fontSize(6.8).fillColor(COLORS.muted).text(entry.label, legendX + 10, y + height - 19, { lineBreak: false });
    legendX += doc.widthOfString(entry.label) + 28;
  });
  doc.y = y + height + 14;
}

function drawInsights(doc: PdfDoc, analytics: DistrictAnalyticsResponse) {
  if (!analytics.insights.length) {
    doc.font("Noto-Regular").fontSize(8.5).fillColor(COLORS.muted).text("Seçili ilçeler arasında tekil bir lider oluşturan bulgu bulunmamaktadır.");
    return;
  }
  analytics.insights.forEach((insight, index) => {
    ensureSpace(doc, 38);
    const y = doc.y;
    doc.circle(PAGE.margin + 10, y + 9, 9).fill(COLORS.blueSoft);
    doc.font("Noto-Semibold").fontSize(7).fillColor(COLORS.blue).text(String(index + 1), PAGE.margin + 6, y + 5, { width: 8, align: "center" });
    doc.font("Noto-Regular").fontSize(8.5).fillColor(COLORS.ink).text(insight.text, PAGE.margin + 30, y, { width: PAGE.width - PAGE.margin * 2 - 115, lineGap: 2 });
    doc.font("Noto-Semibold").fontSize(5.7).fillColor(provenanceColor(insight.provenance)).text(provenanceLabel(insight.provenance), PAGE.width - PAGE.margin - 80, y + 4, { width: 80, align: "right" });
    doc.y = Math.max(doc.y + 8, y + 34);
  });
}

function drawDataSources(doc: PdfDoc, analytics: DistrictAnalyticsResponse) {
  doc.font("Noto-Regular").fontSize(8.2).fillColor(COLORS.muted).text("Bu raporda bazı veri grupları kurumdan elde edilen gerçek kayıtlar, bazıları ise geliştirme ve demo amacıyla oluşturulan deterministik sentetik verilerden oluşmaktadır. Oran ve toplamlar mevcut analiz servisinde hesaplanmıştır.", { lineGap: 3 });
  doc.moveDown(0.8);
  analytics.dataSources.forEach((source) => {
    ensureSpace(doc, 48);
    const y = doc.y;
    doc.font("Noto-Semibold").fontSize(8.2).fillColor(COLORS.ink).text(source.label, PAGE.margin, y, { width: 150 });
    doc.font("Noto-Semibold").fontSize(5.7).fillColor(provenanceColor(source.provenance)).text(`[${provenanceLabel(source.provenance)}]`, PAGE.margin + 154, y + 1, { width: 110 });
    doc.font("Noto-Regular").fontSize(7.4).fillColor(COLORS.muted).text(`Kaynak: ${source.sources.length ? source.sources.join("; ") : "Kaynak alanı bulunamadı"}`, PAGE.margin, y + 15, { width: PAGE.width - PAGE.margin * 2, lineGap: 2 });
    doc.font("Noto-Regular").fontSize(7.4).fillColor(COLORS.ink).text(source.note, PAGE.margin, doc.y + 2, { width: PAGE.width - PAGE.margin * 2, lineGap: 2 });
    doc.y += 10;
  });
}

function addFooters(doc: PdfDoc, generatedAt: string) {
  const range = doc.bufferedPageRange();
  for (let page = range.start; page < range.start + range.count; page += 1) {
    doc.switchToPage(page);
    doc.moveTo(PAGE.margin, PAGE.height - 74).lineTo(PAGE.width - PAGE.margin, PAGE.height - 74).lineWidth(0.5).stroke(COLORS.line);
    doc.font("Noto-Regular").fontSize(6.5).fillColor(COLORS.muted).text(`GSB Insight | ${dateFormatter.format(new Date(generatedAt))}`, PAGE.margin, PAGE.height - 67, { lineBreak: false });
    doc.text(`${page + 1} / ${range.count}`, PAGE.width - PAGE.margin - 50, PAGE.height - 67, { width: 50, align: "right", lineBreak: false });
  }
}

export async function createAnalyticsPdf(analytics: DistrictAnalyticsResponse) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: PAGE.margin, right: PAGE.margin, bottom: 58, left: PAGE.margin },
      bufferPages: true,
      font: FONT_REGULAR,
      info: { Title: "GSB Insight İlçe Karşılaştırma ve Veri Analiz Raporu", Author: "GSB Insight", Subject: analytics.selectedDistricts.join(", ") },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.registerFont("Noto-Regular", FONT_REGULAR);
    doc.registerFont("Noto-Semibold", FONT_SEMIBOLD);

    doc.rect(0, 0, PAGE.width, 18).fill(COLORS.blue);
    doc.roundedRect(PAGE.margin, 42, 78, 58, 4).fillAndStroke(COLORS.white, COLORS.line);
    doc.image(GSB_LOGO, PAGE.margin + 5, 47, { fit: [68, 48], align: "center", valign: "center" });
    doc.font("Noto-Semibold").fontSize(11).fillColor(COLORS.blue).text("GSB INSIGHT", PAGE.margin + 94, 55);
    doc.font("Noto-Regular").fontSize(8).fillColor(COLORS.muted).text("Kurumsal Veri Analiz ve Raporlama Platformu", PAGE.margin + 94, 73, { width: 300 });
    doc.font("Noto-Semibold").fontSize(27).fillColor(COLORS.ink).text("İlçe Karşılaştırma ve\nVeri Analiz Raporu", PAGE.margin, 125, { width: 440, lineGap: 7 });
    doc.moveTo(PAGE.margin, 225).lineTo(PAGE.width - PAGE.margin, 225).lineWidth(2).stroke(COLORS.red);
    doc.font("Noto-Regular").fontSize(9).fillColor(COLORS.muted).text("RAPOR TARİHİ", PAGE.margin, 258);
    doc.font("Noto-Semibold").fontSize(12).fillColor(COLORS.ink).text(dateFormatter.format(new Date(analytics.generatedAt)), PAGE.margin, 275);
    doc.font("Noto-Regular").fontSize(9).fillColor(COLORS.muted).text("SEÇİLEN İLÇELER", PAGE.margin, 320);
    doc.font("Noto-Semibold").fontSize(18).fillColor(COLORS.ink).text(analytics.selectedDistricts.join("  •  "), PAGE.margin, 339, { width: PAGE.width - PAGE.margin * 2, lineGap: 6 });
    doc.roundedRect(PAGE.margin, 430, PAGE.width - PAGE.margin * 2, 105, 5).fill(COLORS.pale);
    doc.font("Noto-Semibold").fontSize(10).fillColor(COLORS.ink).text("Rapor kapsamı", PAGE.margin + 18, 450);
    doc.font("Noto-Regular").fontSize(9).fillColor(COLORS.muted).text("Bu rapor, seçilen ilçelerin mevcut GSB Insight analiz servisi tarafından üretilen KPI, karşılaştırma, grafik ve deterministik bulgularını içerir. Bilgi işlem ilçe kırılımı sentetik analiz verisi olarak açıkça etiketlenir.", PAGE.margin + 18, 472, { width: PAGE.width - PAGE.margin * 2 - 36, lineGap: 4 });
    doc.font("Noto-Semibold").fontSize(8).fillColor(COLORS.blue).text("KURUMSAL VERİ ANALİZİ", PAGE.margin, 690);
    doc.font("Noto-Regular").fontSize(8).fillColor(COLORS.muted).text("Gerçek kayıtlar + deterministik sentetik demo verileri + hesaplanan metrikler", PAGE.margin, 707);

    doc.addPage();
    sectionTitle(doc, "01", "Genel Özet", "KPI değerleri seçilen ilçeler için analiz servisinden alınmıştır. Bilgi işlem talebi il geneli kapsamındadır.");
    drawKpis(doc, analytics);
    sectionTitle(doc, "02", "İlçe Karşılaştırma Tablosu", "Bilgi işlem ilçe metrikleri deterministik sentetik analiz verisidir.");
    drawComparisonTable(doc, analytics);

    doc.addPage();
    sectionTitle(doc, "03", "Grafikler", "Grafikler analiz ekranında kullanılan aynı veri dizilerinin vektör rapor karşılığıdır.");
    drawBarChart(doc, "İlçelere göre tesis sayısı", "Gerçek tesis kayıtlarının seçilen ilçelere dağılımı", analytics.charts.facilities, [{ key: "total", label: "Tesis", color: COLORS.blue }]);
    drawBarChart(doc, "Yurt kapasitesi ve doluluk", "Gerçek kapasite ile deterministik sentetik güncel doluluk", analytics.charts.dormitories, [{ key: "capacity", label: "Kapasite", color: COLORS.blue }, { key: "currentOccupancy", label: "Güncel doluluk", color: COLORS.green }]);
    drawBarChart(doc, "Etkinlik katılımcıları", "Deterministik sentetik etkinlik katılımcı toplamı", analytics.charts.events, [{ key: "participants", label: "Katılımcı", color: COLORS.red }]);
    drawBarChart(doc, "Spor branşı ve antrenör", "Tesise bağlı branş çeşitliliği ve anonim antrenör toplamı", analytics.charts.sportBranches, [{ key: "diversity", label: "Branş", color: COLORS.blue }, { key: "coaches", label: "Antrenör", color: COLORS.amber }]);
    drawBarChart(doc, "Personel dağılımı", "Sentetik toplulaştırılmış personel sayısı", analytics.charts.personnel, [{ key: "total", label: "Personel", color: COLORS.muted }]);

    sectionTitle(doc, "04", "Öne Çıkan Bulgular", "Bulgular mevcut analiz servisinin deterministik karşılaştırma kurallarından alınmıştır.");
    drawInsights(doc, analytics);
    doc.moveDown(0.5);
    sectionTitle(doc, "05", "Bilgi İşlem Verisi", "Mevcut il geneli kayıtları ile sentetik ilçe analizi ayrı kapsamlarla sunulur.");
    doc.font("Noto-Semibold").fontSize(7).fillColor(COLORS.amber).text("[SENTETİK ANALİZ VERİSİ]");
    doc.moveDown(0.35).font("Noto-Regular").fontSize(8.5).fillColor(COLORS.ink).text("Gerçek BT destek kayıtlarında ilçe bilgisi bulunmadığından, ilçe karşılaştırması için deterministik sentetik dağılım kullanılmıştır.", { lineGap: 3 });
    doc.moveDown(0.5).font("Noto-Semibold").fontSize(8).fillColor(COLORS.red).text(`Mevcut il geneli: ${formatAnalyticsValue(analytics.supportTickets.provinceTotals.total, "number")} talep | Açık: ${formatAnalyticsValue(analytics.supportTickets.provinceTotals.open, "number")} | Tamamlanan: ${formatAnalyticsValue(analytics.supportTickets.provinceTotals.completed, "number")} | Ortalama çözüm: ${formatAnalyticsValue(analytics.supportTickets.provinceTotals.averageResolutionHours, "hours")}`);
    doc.moveDown(0.7).font("Noto-Semibold").fontSize(7.5).fillColor(COLORS.ink).text("Seçilen ilçelerin sentetik dağılımı");
    doc.moveDown(0.35);
    analytics.supportTickets.selectedDistrictBreakdown.forEach((item) => {
      doc.font("Noto-Regular").fontSize(7.5).fillColor(COLORS.ink).text(`${item.district}: ${formatAnalyticsValue(item.total, "number")} talep (açık ${formatAnalyticsValue(item.open, "number")}, tamamlanan ${formatAnalyticsValue(item.completed, "number")})`, { lineGap: 2 });
    });
    doc.moveDown(0.35).font("Noto-Regular").fontSize(7).fillColor(COLORS.muted).text(`Tüm ilçelerin sentetik dağılım toplamı: ${formatAnalyticsValue(analytics.supportTickets.syntheticDistrictTotal, "number")} | Seed: ${analytics.supportTickets.generationSeed}`);
    doc.addPage();
    sectionTitle(doc, "06", "Veri Kaynağı ve Veri Kalitesi");
    drawDataSources(doc, analytics);

    addFooters(doc, analytics.generatedAt);
    doc.end();
  });
}
