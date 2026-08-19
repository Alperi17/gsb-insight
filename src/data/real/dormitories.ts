import type { DormitoryGender } from "@/generated/prisma/enums";

export type DormitorySeedRecord = {
  name: string;
  district: string;
  gender: DormitoryGender;
  capacity: number;
  isSynthetic: false;
  source: string;
};

const SOURCE = "GSB yurt kapasite bilgi notu, 10.08.2026";

export const dormitories: DormitorySeedRecord[] = [
  { name: "Çanakkale Kız Öğrenci Yurdu", district: "Merkez", gender: "KIZ", capacity: 1054, isSynthetic: false, source: SOURCE },
  { name: "Terzioğlu Kız Öğrenci Yurdu", district: "Merkez", gender: "KIZ", capacity: 2096, isSynthetic: false, source: SOURCE },
  { name: "Safiye Hüseyin Öğrenci Yurdu", district: "Merkez", gender: "KIZ", capacity: 2882, isSynthetic: false, source: SOURCE },
  { name: "Onsekiz Mart Öğrenci Yurdu", district: "Merkez", gender: "KIZ", capacity: 1510, isSynthetic: false, source: SOURCE },
  { name: "Adile Sultan Öğrenci Yurdu", district: "Merkez", gender: "ERKEK", capacity: 264, isSynthetic: false, source: SOURCE },
  { name: "Kerime Sultan Öğrenci Yurdu", district: "Merkez", gender: "ERKEK", capacity: 1437, isSynthetic: false, source: SOURCE },
  { name: "Nusrat Öğrenci Yurdu", district: "Merkez", gender: "ERKEK", capacity: 1437, isSynthetic: false, source: SOURCE },
  { name: "Çan Öğrenci Yurdu", district: "Çan", gender: "ERKEK", capacity: 706, isSynthetic: false, source: SOURCE },
  { name: "Gökçeada Öğrenci Yurdu", district: "Gökçeada", gender: "KARMA", capacity: 376, isSynthetic: false, source: SOURCE },
  { name: "Biga Öğrenci Yurdu", district: "Biga", gender: "KIZ", capacity: 1368, isSynthetic: false, source: SOURCE },
  { name: "Ahmet Bican Öğrenci Yurdu", district: "Biga", gender: "ERKEK", capacity: 1044, isSynthetic: false, source: SOURCE },
];
