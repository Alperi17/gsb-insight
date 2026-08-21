import type { Metadata } from "next";

import { InfoSection, PublicInfoShell } from "@/components/layout/public-info-shell";

export const metadata: Metadata = {
  title: "Veri Gizliliği",
  description: "GSB Insight prototipinde veri kaynakları, kişisel veri sınırlamaları ve kurumsal konum kullanımına ilişkin açıklama.",
};

export default function PrivacyPage() {
  return (
    <PublicInfoShell eyebrow="Veri gizliliği" title="Prototipin veri kullanım sınırları" description="Bu sayfa, GSB Insight projesinde verinin nasıl ele alındığını anlaşılır biçimde açıklar. Resmî kurum politikası veya hukuki danışmanlık metni değildir.">
      <div className="max-w-4xl rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <InfoSection title="Proje ortamı"><p>GSB Insight, staj ve proje sunumu kapsamında geliştirilen çalışan bir prototiptir. İçerdiği veri ve işlevler bir production kurum sistemi, resmî kayıt kaynağı veya kurum politikası olarak değerlendirilmemelidir.</p></InfoSection>
        <InfoSection title="Kişisel veri kullanılmaması"><p>Sistemde gerçek kişilere ait verilerin kullanılması amaçlanmaz. Kişi adı, telefon, e-posta, T.C. kimlik numarası ve benzeri kişisel veya hassas alanlar veri modelinin parçası değildir ve sisteme aktarılmamalıdır.</p></InfoSection>
        <InfoSection title="Import Center korumaları"><p>Import Center, TCKN, telefon, e-posta ve kişi adı gibi kolonları kişisel veri riskini azaltmak için engeller. Dosyalar doğrudan çalıştırılmaz; desteklenen kolonlar, veri tipleri ve satır hataları veritabanına yazma işleminden önce doğrulanır.</p></InfoSection>
        <InfoSection title="Veri türlerinin ayrımı"><p>Kaynağı bilinen kurum kayıtları <strong className="text-slate-900">gerçek</strong>, geliştirme ve test amacıyla deterministik oluşturulan kayıtlar <strong className="text-slate-900">sentetik</strong> olarak işaretlenir. Boş kapasite, doluluk oranı, katılım oranı ve çözüm süresi gibi <strong className="text-slate-900">hesaplanan</strong> alanlar servis katmanında üretilir ve kaynak veri gibi saklanmaz.</p></InfoSection>
        <InfoSection title="Kurumsal konum bilgileri"><p>Harita verileri spor tesisi, yurt ve gençlik merkezi gibi kurumsal varlıklara aittir. Kişisel konum takibi yapılmaz. Tam konumu kamu kaynaklarıyla doğrulanan kayıtlar ile yalnızca ilçe merkezini temsil eden yaklaşık kayıtlar kullanıcıya ayrı doğruluk etiketleriyle gösterilir.</p></InfoSection>
        <InfoSection title="Güvenli veri kullanımı"><p>Proje ortamına kişisel, hassas veya paylaşım yetkisi bulunmayan veri yüklenmemelidir. Gerçek kaynak çalışma dosyaları, yerel SQLite veritabanı, environment secret&apos;ları ve ham geocoding cache yayınlanan kaynak kod kapsamının dışında tutulur.</p></InfoSection>
      </div>
    </PublicInfoShell>
  );
}
