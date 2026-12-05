import * as THREE from "three";

export interface CameraStop {
  p: number;
  label: string;
  sublabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export const CLOUD_SWAP_P = 0.355;

export const MAP_STOPS: CameraStop[] = [
  {
    p: 0.0,
    label: "Indonesia",
    sublabel: "Kepulauan Nusantara",
    position: [22, 92, 96],
    target: [32, 0, 10],
    fov: 45,
  },
  {
    p: 0.12,
    label: "Pulau Sumatra",
    sublabel: "Koridor Barat Indonesia",
    position: [12, 42, 46],
    target: [5, 0, 2],
    fov: 42,
  },
  {
    p: 0.24,
    label: "Provinsi Riau",
    sublabel: "Jantung Melayu Sumatra",
    position: [-3, 16, 18.5],
    target: [-3.5, 0.7, 0.2],
    fov: 38,
  },
  {
    p: CLOUD_SWAP_P,
    label: "Kota Pekanbaru",
    sublabel: "0.51° LU · 101.45° BT",
    position: [-0.4, 2.4, 3.0],
    target: [0, 0.9, 0],
    fov: 35,
  },
];

export const CITY_STOPS: CameraStop[] = [
  {
    p: CLOUD_SWAP_P,
    label: "Langit Pekanbaru",
    sublabel: "Memasuki Ruang Kota",
    position: [36, 86, 78],
    target: [0, 12, -6],
    fov: 44,
  },
  {
    p: 0.44,
    label: "1 · Discover",
    sublabel: "Distrik Tenggara · Penemuan Terpusat",
    position: [52, 27, 54],
    target: [-8, 9, -8],
    fov: 41,
  },
  {
    p: 0.55,
    label: "2 · Understand",
    sublabel: "Koridor Timur · Profil & Aktivitas",
    position: [60, 23, -24],
    target: [-2, 10, -18],
    fov: 40,
  },
  {
    p: 0.66,
    label: "3 · Participate",
    sublabel: "Distrik Utara · Pengajuan Bergabung",
    position: [-10, 27, -68],
    target: [-6, 10, -10],
    fov: 40,
  },
  {
    p: 0.77,
    label: "Kategori Minat",
    sublabel: "Koridor Barat · 8 Bidang Komunitas",
    position: [-64, 25, -12],
    target: [2, 9, -8],
    fov: 41,
  },
  {
    p: 0.88,
    label: "Agenda Kota",
    sublabel: "Distrik Barat Daya · Event Terdekat",
    position: [-48, 23, 58],
    target: [2, 8, 4],
    fov: 41,
  },
  {
    p: 1.0,
    label: "Mulai Berkontribusi",
    sublabel: "Panorama 360° Kota Pekanbaru",
    position: [38, 62, 66],
    target: [-2, 7, -6],
    fov: 44,
  },
];

export const TOUR_HUD_STOPS = [
  { p: 0.0, short: "Beranda", title: "Indonesia" },
  { p: 0.12, short: "Sumatra", title: "Pulau Sumatra" },
  { p: 0.24, short: "Riau", title: "Provinsi Riau" },
  { p: 0.34, short: "Pekanbaru", title: "Kota Pekanbaru" },
  { p: 0.44, short: "Cari", title: "Cari komunitas" },
  { p: 0.55, short: "Kenali", title: "Kenali kegiatan" },
  { p: 0.66, short: "Gabung", title: "Ajukan bergabung" },
  { p: 0.77, short: "Kategori", title: "Bidang minat" },
  { p: 0.88, short: "Agenda", title: "Kegiatan terdekat" },
  { p: 0.98, short: "Mulai", title: "Mulai berkegiatan" },
] as const;

const mapPosCurve = new THREE.CatmullRomCurve3(
  MAP_STOPS.map((s) => new THREE.Vector3(...s.position)),
  false,
  "centripetal"
);
const mapTgtCurve = new THREE.CatmullRomCurve3(
  MAP_STOPS.map((s) => new THREE.Vector3(...s.target)),
  false,
  "centripetal"
);

const cityPosCurve = new THREE.CatmullRomCurve3(
  CITY_STOPS.map((s) => new THREE.Vector3(...s.position)),
  false,
  "centripetal"
);
const cityTgtCurve = new THREE.CatmullRomCurve3(
  CITY_STOPS.map((s) => new THREE.Vector3(...s.target)),
  false,
  "centripetal"
);

function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

export function getCloudVeilOpacity(p: number): number {
  if (p <= 0.29 || p >= 0.42) return 0;
  if (p < CLOUD_SWAP_P) {
    return smoothstep(0.29, CLOUD_SWAP_P - 0.006, p);
  }
  return 1 - smoothstep(CLOUD_SWAP_P + 0.006, 0.42, p);
}

const outPos = new THREE.Vector3();
const outTgt = new THREE.Vector3();

export function sampleTourCamera(p: number): {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  isCity: boolean;
} {
  const clamped = Math.max(0, Math.min(1, p));

  if (clamped < CLOUD_SWAP_P) {
    const localT = Math.max(0, Math.min(1, clamped / CLOUD_SWAP_P));
    mapPosCurve.getPointAt(localT, outPos);
    mapTgtCurve.getPointAt(localT, outTgt);
    const fov = THREE.MathUtils.lerp(45, 35, localT);
    return { position: outPos, target: outTgt, fov, isCity: false };
  }

  const localT = Math.max(
    0,
    Math.min(1, (clamped - CLOUD_SWAP_P) / (1 - CLOUD_SWAP_P))
  );
  cityPosCurve.getPointAt(localT, outPos);
  cityTgtCurve.getPointAt(localT, outTgt);
  const fov =
    localT < 0.15
      ? THREE.MathUtils.lerp(44, 41, localT / 0.15)
      : localT > 0.85
        ? THREE.MathUtils.lerp(41, 44, (localT - 0.85) / 0.15)
        : 40.5;
  return { position: outPos, target: outTgt, fov, isCity: true };
}
