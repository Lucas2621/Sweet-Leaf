import { env } from "@/lib/env";

const BASE = env.perenual.apiUrl;
const API_KEY = env.perenual.apiKey;

function url(path, params = {}) {
  const u = new URL(`${BASE}${path.startsWith("/") ? path : `/${path}`}`);
  u.searchParams.set("key", API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v != null && v !== "") u.searchParams.set(k, String(v));
  });
  return u.toString();
}

export async function searchSpecies(q) {
  if (!API_KEY) throw new Error("VITE_PERENUAL_API_KEY is not set in .env.local");

  const res = await fetch(url("/api/v2/species-list", { q, per_page: 5 }));
  if (!res.ok) throw new Error(`Perenual API error: ${res.status}`);

  const data = await res.json();
  const list = data.data || [];

  return list.map((s) => ({
    id: s.id,
    common_name: s.common_name || "",
    scientific_name: Array.isArray(s.scientific_name)
      ? s.scientific_name[0]
      : s.scientific_name || "",
  }));
}

export async function getSpeciesDetails(speciesId) {
  if (!API_KEY) throw new Error("VITE_PERENUAL_API_KEY is not set in .env.local");

  const res = await fetch(url(`/api/v2/species/details/${speciesId}`));
  if (!res.ok) throw new Error(`Perenual API error: ${res.status}`);

  const s = await res.json();

  const sun = s.sunlight;
  const sunStr = Array.isArray(sun) ? sun.join(", ") : sun || "";
  const watering = (s.watering || s.watering_general_benchmark?.value) ?? "";

  const descParts = [];
  if (watering) descParts.push(`Watering: ${watering}`);
  if (sunStr) descParts.push(`Sunlight: ${sunStr}`);
  if (s.description) descParts.push(s.description);

  return {
    description: descParts.join(" • "),
    plant_type: s.type || s.cycle || "houseplant",
    difficulty: s.care_level || "easy",
    sunlight: Array.isArray(s.sunlight) ? s.sunlight[0] : s.sunlight || "medium",
    watering_interval_days:
      s.watering_general_benchmark?.value === "Frequently"
        ? 3
        : s.watering_general_benchmark?.value === "Average"
        ? 7
        : s.watering_general_benchmark?.value === "Minimum"
        ? 14
        : 7,
    fertilize_interval_days: 30,
    temperature_min: s.hardiness?.min ?? 60,
    temperature_max: s.hardiness?.max ?? 80,
    humidity: "medium",
    toxicity_pets: false,
  };
}