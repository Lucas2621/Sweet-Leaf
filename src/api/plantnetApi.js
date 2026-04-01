import { env } from "@/lib/env";

const API_KEY = env.plantnet.apiKey;
const BASE = env.plantnet.apiUrl;

export async function identifyPlant(file) {
  if (!API_KEY) {
    throw new Error("VITE_PLANTNET_API_KEY is not set in .env.local");
  }

  const formData = new FormData();
  formData.append("images", file);
  formData.append("organs", "leaf");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(`${BASE}/v2/identify/all?api-key=${API_KEY}`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`PlantNet API error: ${res.status} ${text}`);
    }

    const data = await res.json();

    return (data.results || []).map((r) => ({
      scientific_name: r.species?.scientificNameWithoutAuthor || "",
      common_name: r.species?.commonNames?.[0] || "",
      score: r.score || 0,
    }));
  } finally {
    clearTimeout(timeout);
  }
}