export type SportBranchSeedRecord = {
  name: string;
  coachCount: number;
  isSynthetic: false;
  source: string;
};

const SOURCE = "GSB spor branşları panosu, 11.08.2026; kişisel bilgiler hariç";

export const sportBranches: SportBranchSeedRecord[] = [
  { name: "Atıcılık", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Atletizm", coachCount: 3, isSynthetic: false, source: SOURCE },
  { name: "Badminton", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Basketbol", coachCount: 2, isSynthetic: false, source: SOURCE },
  { name: "Basketbol Özel Sporcular", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Boks", coachCount: 2, isSynthetic: false, source: SOURCE },
  { name: "Cimnastik", coachCount: 3, isSynthetic: false, source: SOURCE },
  { name: "Fitness", coachCount: 2, isSynthetic: false, source: SOURCE },
  { name: "Futbol (Kadın)", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Güreş", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Hentbol", coachCount: 2, isSynthetic: false, source: SOURCE },
  { name: "Judo", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Kano", coachCount: 2, isSynthetic: false, source: SOURCE },
  { name: "Karate", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Masa Tenisi", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Okçuluk", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Sualtı Sporları", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Tenis", coachCount: 2, isSynthetic: false, source: SOURCE },
  { name: "Taekwondo", coachCount: 1, isSynthetic: false, source: SOURCE },
  { name: "Voleybol", coachCount: 3, isSynthetic: false, source: SOURCE },
  { name: "Yüzme", coachCount: 5, isSynthetic: false, source: SOURCE },
];
