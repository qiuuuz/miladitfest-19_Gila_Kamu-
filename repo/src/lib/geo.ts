export interface CityAnchor {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  isCapital?: boolean;
}

export const RIAU_CITIES: CityAnchor[] = [
  { name: "Pekanbaru", slug: "pekanbaru", lat: 0.51, lng: 101.45, isCapital: true },
  { name: "Dumai", slug: "dumai", lat: 1.67, lng: 101.45 },
  { name: "Siak", slug: "siak", lat: 0.8, lng: 102.05 },
  { name: "Bengkalis", slug: "bengkalis", lat: 1.47, lng: 102.1 },
  { name: "Bangkinang", slug: "bangkinang", lat: 0.34, lng: 101.03 },
  { name: "Pangkalan Kerinci", slug: "pangkalan-kerinci", lat: 0.33, lng: 101.85 },
];

export const BBOX_INDONESIA = { minLng: 95.0, minLat: -11.0, maxLng: 141.0, maxLat: 6.0 };
export const BBOX_SUMATRA = { minLng: 95.0, minLat: -6.0, maxLng: 106.0, maxLat: 6.0 };
export const BBOX_RIAU = { minLng: 100.0, minLat: -1.0, maxLng: 103.8, maxLat: 2.5 };

export const MAP_CENTER_LNG = 101.45;
export const MAP_CENTER_LAT = 0.51;
export const MAP_SCALE = 3.5;

export function geoTo3D(lng: number, lat: number): [number, number, number] {
  const x = (lng - MAP_CENTER_LNG) * MAP_SCALE;
  const z = -(lat - MAP_CENTER_LAT) * MAP_SCALE;
  return [x, 0, z];
}
