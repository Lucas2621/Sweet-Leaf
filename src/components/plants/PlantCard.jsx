import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Droplets, Sun, AlertTriangle } from "lucide-react";
import { differenceInDays } from "date-fns";

const healthColors = {
  thriving: "bg-primary text-primary-foreground",
  healthy: "bg-primary/80 text-primary-foreground",
  needs_attention: "bg-accent text-accent-foreground",
  struggling: "bg-destructive text-destructive-foreground",
};

export default function PlantCard({ plant }) {
  const daysSinceWatered = plant.last_watered
    ? differenceInDays(new Date(), new Date(plant.last_watered))
    : null;

  const needsWater =
    daysSinceWatered !== null &&
    daysSinceWatered >= (plant.watering_interval_days || 7);

  return (
    <Link to={createPageUrl("PlantProfile") + `?id=${plant.id}`} className="block">
      <div className="rounded-2xl overflow-hidden border border-border bg-card hover:shadow-lg transition-all duration-300 active:scale-[0.97]">
        <div className="relative h-36">
          {plant.photo_url ? (
            <img
              src={plant.photo_url}
              alt={plant.plant_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
              <span className="text-4xl">🌿</span>
            </div>
          )}

          {plant.toxicity_pets && (
            <div className="absolute top-2 right-2 bg-destructive/90 text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
              <AlertTriangle className="w-2.5 h-2.5" />
              Pets
            </div>
          )}
        </div>

        <div className="p-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-sm">{plant.nickname || plant.plant_name}</h3>
              <p className="text-xs text-muted-foreground italic">{plant.scientific_name}</p>
            </div>
            {plant.health_status && (
              <span className={`text-[10px] px-2 py-1 rounded-full ${healthColors[plant.health_status] || "bg-muted"}`}>
                {plant.health_status.replace("_", " ")}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Droplets className={`w-3.5 h-3.5 ${needsWater ? "text-blue-600" : ""}`} />
              <span>{needsWater ? "Needs water" : `Every ${plant.watering_interval_days || 7}d`}</span>
            </div>
            <div className="flex items-center gap-1">
              <Sun className="w-3.5 h-3.5" />
              <span>{plant.sunlight || "medium"}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}