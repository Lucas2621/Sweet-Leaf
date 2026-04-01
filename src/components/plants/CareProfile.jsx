import React from "react";
import { Droplets, Sun, Thermometer, Wind, Flower2, Scissors, AlertTriangle, Beaker } from "lucide-react";

const sunlightLabels = {
  low: "Low Light",
  medium: "Medium Light",
  bright_indirect: "Bright Indirect",
  direct: "Direct Sun",
};

const humidityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export default function CareProfile({ plant }) {
  const careItems = [
    {
      icon: Droplets,
      label: "Watering",
      value: `Every ${plant.watering_interval_days || 7} days`,
      color: "text-blue-600 bg-blue-50",
    },
    {
      icon: Sun,
      label: "Sunlight",
      value: sunlightLabels[plant.sunlight] || plant.sunlight || "Medium",
      color: "text-amber-600 bg-amber-50",
    },
    {
      icon: Thermometer,
      label: "Temperature",
      value:
        plant.temperature_min && plant.temperature_max
          ? `${plant.temperature_min}°F – ${plant.temperature_max}°F`
          : "60°F – 80°F",
      color: "text-red-500 bg-red-50",
    },
    {
      icon: Wind,
      label: "Humidity",
      value: humidityLabels[plant.humidity] || plant.humidity || "Medium",
      color: "text-teal-600 bg-teal-50",
    },
    {
      icon: Beaker,
      label: "Fertilizing",
      value: plant.fertilize_interval_days
        ? `Every ${plant.fertilize_interval_days} days`
        : "Monthly during growing season",
      color: "text-violet-600 bg-violet-50",
    },
    {
      icon: Flower2,
      label: "Plant Type",
      value: plant.plant_type || "Houseplant",
      color: "text-pink-600 bg-pink-50",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        {careItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border bg-card p-4 flex gap-3 items-start">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-sm text-muted-foreground">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {plant.toxicity_pets && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
          <div>
            <p className="font-medium text-sm">Pet Warning</p>
            <p className="text-sm text-muted-foreground">This plant may be toxic to pets.</p>
          </div>
        </div>
      )}
    </div>
  );
}