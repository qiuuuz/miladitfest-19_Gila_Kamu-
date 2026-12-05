import fs from "fs";
import path from "path";

function roundCoords(coords: unknown): unknown {
  if (Array.isArray(coords) && typeof coords[0] === "number" && typeof coords[1] === "number") {
    return [Math.round(coords[0] * 1000) / 1000, Math.round(coords[1] * 1000) / 1000];
  }
  return Array.isArray(coords) ? coords.map(roundCoords) : coords;
}

async function buildGeo() {
  const url =
    "https://raw.githubusercontent.com/superpikar/indonesia-geojson/master/indonesia-province-simple.json";
  console.log("Fetching GeoJSON from", url);
  const res = await fetch(url);
  const data = (await res.json()) as {
    features: Array<{
      properties: { ID?: number | string; Propinsi?: string };
      geometry: { type: string; coordinates: unknown };
    }>;
  };

  const sumatraProvinces = new Set([
    "RIAU",
    "SUMATERA UTARA",
    "SUMATERA BARAT",
    "SUMATERA SELATAN",
    "JAMBI",
    "LAMPUNG",
    "BENGKULU",
    "DI. ACEH",
    "BANGKA BELITUNG",
  ]);

  const features = data.features.map((f, idx) => {
    const rawName = (f.properties.Propinsi || "").trim();
    const isRiau = rawName === "RIAU";
    const isSumatra = sumatraProvinces.has(rawName);

    return {
      type: "Feature",
      id: f.properties.ID || idx + 1,
      properties: {
        id: String(f.properties.ID || idx + 1),
        name: rawName,
        isSumatra,
        isRiau,
      },
      geometry: {
        type: f.geometry.type,
        coordinates: roundCoords(f.geometry.coordinates),
      },
    };
  });

  const geoJson = {
    type: "FeatureCollection",
    features,
  };

  const outDir = path.resolve(process.cwd(), "public/geo");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, "id.topo.json");
  fs.writeFileSync(outPath, JSON.stringify(geoJson));
  console.log(
    "Saved geojson to",
    outPath,
    "size:",
    (fs.statSync(outPath).size / 1024).toFixed(1),
    "KB"
  );
}

buildGeo().catch((err) => {
  console.error(err);
  process.exit(1);
});
