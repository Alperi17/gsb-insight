# GSB Insight

Çanakkale Gençlik ve Spor İl Müdürlüğü verilerini görüntüleme, filtreleme ve analiz etme amaçlı Next.js MVP projesi.

Bu proje Çanakkale GSB İl Müdürlüğü staj sürecinde geliştirilmiş bir kurumsal veri analiz ve raporlama prototipidir. Uygulamadaki bazı veri setleri demonstrasyon amacıyla sentetik olarak oluşturulmuştur.

## Teknoloji

- Next.js ve TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite
- ExcelJS
- Node.js `scrypt` tabanlı parola hashleme ve veritabanı oturumları

## Kurulum

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm db:seed:auth
pnpm dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışır.

## Kimlik Doğrulama

Uygulama iki role sahiptir:

- `VIEWER`: Dashboard, analiz, veri kalitesi ve veri modüllerini görüntüler.
- `DATA_MANAGER`: Görüntüleme yetkilerine ek olarak Veri Import Merkezi'ni kullanır.

Demo kullanıcılar kaynak kodda parola taşımaz. Yerel `.env` dosyasında `DEMO_VIEWER_PASSWORD` ve `DEMO_MANAGER_PASSWORD` değerlerini en az 12 karakter olacak şekilde tanımladıktan sonra `pnpm db:seed:auth` çalıştırılır. Bu seed üretim ortamında çalışmaz.

Parolalar salt içeren `scrypt` hashleri olarak saklanır. Girişte üretilen rastgele oturum anahtarının yalnızca SHA-256 özeti veritabanına yazılır; ham anahtar `HttpOnly`, `SameSite=Lax` ve üretimde `Secure` çerezde tutulur. Yetkilendirme proxy, sayfa veri erişim katmanı ve API Route Handler katmanlarında doğrulanır.

## Environment Variables

`.env` dosyaları Git tarafından takip edilmez. Yerel geliştirme için `.env.example` kopyalanarak aşağıdaki değerler güvenli biçimde tanımlanır:

- `DATABASE_URL`: Yerel SQLite bağlantısı.
- `DEMO_VIEWER_PASSWORD`: Geliştirme ortamındaki viewer hesabının parolası.
- `DEMO_MANAGER_PASSWORD`: Geliştirme ortamındaki data manager hesabının parolası.
- `AUTH_SESSION_TTL_HOURS`: Oturum süresi; varsayılan değer 8 saattir.

Gerçek parola veya secret değerleri kaynak koda ve README'ye yazılmaz.

## Veri Komutları

```bash
pnpm data:import:facilities
pnpm verify:day1
```

`data:import:facilities`, yerel `data/raw/Tesisler.xlsx` dosyasındaki 80 tesis kaydını içeri aktarır. Bu gerçek kaynak Excel güvenlik nedeniyle repository'ye dahil edilmez; komutu çalıştıracak yetkili geliştirici dosyayı kendi yerel ortamında bu konuma yerleştirmelidir. Seed komutu tüm MVP veri gruplarını deterministik biçimde yeniden oluşturur.

## Veri Kökeni

- Tesis ve yurt temel kayıtları gerçek veridir ve `isSynthetic: false` taşır.
- Yurt doluluk snapshot'ları ve eksik MVP grupları `isSynthetic: true` taşır.
- Yurt boş kapasitesi ve doluluk oranı servis katmanında hesaplanır; veritabanında saklanmaz.
- Görsellerdeki kişi adları ve telefon numaraları projeye aktarılmaz.
- Gerçek kaynak çalışma dosyaları, yerel SQLite veritabanı ve ham geocoding cache'i GitHub yayın kapsamı dışında tutulur.

## Gelişmiş Analitik

`/analiz` ekranı 1-4 ilçe karşılaştırmasına ek olarak tesis, yurt, etkinlik, spor, personel ve bilgi işlem modülleri için il geneli dağılımlar ve hesaplanan metrikler sunar. Analitik hesaplamalar UI içinde yapılmaz; Prisma kullanan servis katmanından `/api/analytics/overview` ve mevcut ilçe karşılaştırma API'sine aktarılır.

- Gerçek tarihsel snapshot bulunmadığı için trend veya dönemsel artış oranı üretilmez.
- Grafik ve KPI bağlantıları ilgili filtreli veri modülüne drill-down yapar.
- `REAL`, `SYNTHETIC` ve karma hesap ayrımı analitik kartlarda ve PDF raporunda gösterilir.
- Yurt boş kapasitesi/doluluk oranı, etkinlik katılım oranı, sporcu-antrenör oranı ve BT çözüm süresi servis katmanında hesaplanır; veritabanına yazılmaz.
- Etkinlik kayıtlarında tesis/gençlik merkezi ilişkisi bulunmadığından mekân dağılımı uydurulmaz ve arayüzde kapsam notu gösterilir.

## Harita ve Konum

`/harita` ekranı spor tesisleri, yurtlar ve gençlik merkezlerini `/api/map` üzerinden kontrollü marker verisiyle gösterir. Harita BSD-2-Clause lisanslı Leaflet kullanır; taban haritası normal etkileşimli görüntüleme için OpenStreetMap raster tile servisinden alınır.

- Adresle doğrulanan koordinatlar `ADDRESS_GEOCODED / EXACT` olarak etiketlenir.
- Adres eşleşmesi olmayan kayıtlar sabit ilçe merkezi koordinatına `DISTRICT_CENTER / APPROXIMATE` olarak düşer.
- İlçe merkezi de bulunamazsa kayıt `NONE / UNKNOWN` durumuyla listelenir ve haritaya marker eklenmez.
- Marker koordinatlarına rastgele veya görsel amaçlı sapma eklenmez; aynı merkezdeki kayıtlar tür bazında gruplanır.
- Uygulama çalışma zamanında geocoding isteği yapmaz. `pnpm geocode:map`, yalnızca veri sahibinin açık dış servis aktarım onayıyla, tek seferlik ve saniyede bir isteğin altında çalışan cache hazırlığı içindir.
- Ham geocoding sonuçları `data/cache/` altında yerel tutulur. Uygulamanın kullandığı 18 doğrulanmış kamu koordinatı yalnızca temizlenmiş `src/data/locations/verified-facility-locations.json` envanterinde saklanır.
- OpenStreetMap atfı haritada görünür tutulur; toplu tile indirme, offline tile cache ve prefetch yapılmaz. Production kullanımında [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) ve geocoding hazırlığında [Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/) izlenmelidir. OSM topluluk tile servisi SLA sağlamaz; yüksek trafik için uygun bir production provider veya self-hosted tile katmanı seçilmelidir.

## Kontroller

```bash
pnpm lint
pnpm build
pnpm verify:day1
pnpm verify:auth
pnpm verify:import
pnpm verify:analytics
pnpm verify:map
```

`verify:auth` ve `verify:map` için demo parola ortam değişkenlerinin ve çalışan yerel sunucunun hazır olması gerekir. `verify:import` veri yöneticisi hesabıyla import API'lerini doğrular.
