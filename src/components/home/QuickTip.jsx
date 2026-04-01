import React, { useState, useEffect } from "react";
import { Lightbulb, RefreshCw } from "lucide-react";
import { searchSpecies, getSpeciesDetails } from "@/api/perenualApi";

const fallbackTips = [
  "Water your plants in the morning for best absorption.",
  "Yellow leaves often indicate overwatering, not underwatering.",
  "Most houseplants prefer indirect sunlight.",
  "Group tropical plants together to increase humidity.",
  "Let tap water sit overnight before watering to remove chlorine.",
  "Rotate your plants weekly for even growth.",
  "Check the top inch of soil before watering — if dry, it's time.",
];

export default function QuickTip({ plants }) {
  const [tip, setTip] = useState("");
  const [loading, setLoading] = useState(false);

  const getRandomFallback = () => {
    return fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
  };

  const fetchTip = async () => {
    if (plants.length === 0) {
      setTip(getRandomFallback());
      return;
    }

    setLoading(true);
    try {
      const plant = plants[Math.floor(Math.random() * Math.min(5, plants.length))];
      const name = plant.plant_name || plant.scientific_name;
      if (name) {
        const list = await searchSpecies(name);
        if (list.length > 0) {
          const details = await getSpeciesDetails(list[0].id);
          setTip(details.description || getRandomFallback());
          setLoading(false);
          return;
        }
      }
    } catch (_) {}

    setTip(getRandomFallback());
    setLoading(false);
  };

  useEffect(() => {
    setTip(getRandomFallback());
  }, []);

  return (
    <div className="rounded-2xl border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h3 className="font-semibold">Quick Tip</h3>
        </div>
        <button
          onClick={fetchTip}
          disabled={loading}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <p className="text-sm text-muted-foreground">{loading ? "Loading tip..." : tip}</p>
    </div>
  );
}