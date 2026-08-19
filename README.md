# GSB Insight

Çanakkale Gençlik ve Spor İl Müdürlüğü verilerini görüntüleme, filtreleme ve analiz etme amaçlı Next.js MVP projesi.

## Teknoloji

- Next.js ve TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite
- ExcelJS

## Kurulum

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışır.

## Veri Komutları

```bash
pnpm data:import:facilities
pnpm verify:day1
```

`data:import:facilities`, `data/raw/Tesisler.xlsx` dosyasındaki 80 tesis kaydını içeri aktarır. Seed komutu tüm MVP veri gruplarını deterministik biçimde yeniden oluşturur.

## Veri Kökeni

- Tesis ve yurt temel kayıtları gerçek veridir ve `isSynthetic: false` taşır.
- Yurt doluluk snapshot'ları ve eksik MVP grupları `isSynthetic: true` taşır.
- Yurt boş kapasitesi ve doluluk oranı servis katmanında hesaplanır; veritabanında saklanmaz.
- Görsellerdeki kişi adları ve telefon numaraları projeye aktarılmaz.

## Kontroller

```bash
pnpm lint
pnpm build
pnpm verify:day1
```
