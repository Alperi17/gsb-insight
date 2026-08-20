export type DistrictCenter = {
  latitude: number;
  longitude: number;
  source: string;
};

// Administrative center coordinates are fixed reference data, never random marker offsets.
export const districtCenters: Record<string, DistrictCenter> = {
  Ayvacık: { latitude: 39.601185, longitude: 26.4031312, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Bayramiç: { latitude: 39.8086241, longitude: 26.6130041, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Biga: { latitude: 40.2269793, longitude: 27.2428365, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Bozcaada: { latitude: 39.8347344, longitude: 26.0701917, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Çan: { latitude: 40.0289459, longitude: 27.0511631, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Eceabat: { latitude: 40.1852143, longitude: 26.3590969, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Ezine: { latitude: 39.8019438, longitude: 26.3042498, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Gelibolu: { latitude: 40.4054063, longitude: 26.6722539, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Gökçeada: { latitude: 40.2003874, longitude: 25.9084625, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Lapseki: { latitude: 40.3443674, longitude: 26.6845975, source: "OpenStreetMap Nominatim ilçe merkezi" },
  Merkez: { latitude: 40.146271, longitude: 26.4028892, source: "OpenStreetMap Nominatim il merkezi" },
  Yenice: { latitude: 39.9297524, longitude: 27.2555358, source: "OpenStreetMap Nominatim ilçe merkezi" },
};
