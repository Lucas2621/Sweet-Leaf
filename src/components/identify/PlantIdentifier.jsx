import React, { useEffect, useRef, useState } from "react";
import { identifyPlant } from "@/api/plantnetApi";
import { searchSpecies, getSpeciesDetails } from "@/api/perenualApi";
import { uploadPlantPhoto, getUserId } from "@/api/supabaseData";
import { Camera, Upload, Loader2, Leaf, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function PlantIdentifier({ onSavePlant }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const fileRef = useRef(null);
  const selectedFileRef = useRef(null);

  const clearSelection = () => {
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(null);
    setResults([]);
    selectedFileRef.current = null;

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleFile = (file) => {
    if (!file) return;

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    selectedFileRef.current = file;

    const newPreviewUrl = URL.createObjectURL(file);
    setPreviewUrl(newPreviewUrl);
    setResults([]);
  };

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const identifyPlantFromImage = async () => {
    const file = selectedFileRef.current || fileRef.current?.files?.[0];

    if (!file) {
      toast.error("Please choose a photo first.");
      return;
    }

    setLoading(true);

    try {
      const plantnetResults = await identifyPlant(file);

      if (!plantnetResults || plantnetResults.length === 0) {
        toast.error("No plant matches found.");
        setResults([]);
        return;
      }

      const enriched = [];

      for (const r of plantnetResults.slice(0, 3)) {
        const nameToSearch = r.common_name || r.scientific_name;

        let plantData = {
          common_name: r.common_name || "Unknown",
          scientific_name: r.scientific_name || "",
          confidence: r.score || 0,
          description: "Identification complete.",
          plant_type: "houseplant",
          difficulty: "easy",
          sunlight: "medium",
          watering_interval_days: 7,
          fertilize_interval_days: 30,
          temperature_min: null,
          temperature_max: null,
          humidity: null,
          toxicity_pets: null,
        };

        if (nameToSearch) {
          try {
            const species = await searchSpecies(nameToSearch);

            if (species && species.length > 0) {
              const details = await getSpeciesDetails(species[0].id);

              plantData = {
                ...plantData,
                common_name:
                  r.common_name || species[0].common_name || plantData.common_name,
                scientific_name:
                  r.scientific_name ||
                  species[0].scientific_name ||
                  plantData.scientific_name,
                description: details?.description || plantData.description,
                plant_type: details?.plant_type || plantData.plant_type,
                difficulty: details?.difficulty || plantData.difficulty,
                sunlight: Array.isArray(details?.sunlight)
                  ? details.sunlight.join(", ")
                  : details?.sunlight || plantData.sunlight,
                watering_interval_days:
                  details?.watering_interval_days ??
                  plantData.watering_interval_days,
                fertilize_interval_days:
                  details?.fertilize_interval_days ??
                  plantData.fertilize_interval_days,
                temperature_min: details?.temperature_min ?? null,
                temperature_max: details?.temperature_max ?? null,
                humidity: details?.humidity ?? null,
                toxicity_pets: details?.toxicity_pets ?? null,
              };
            }
          } catch (perenualError) {
            console.error("Perenual error:", perenualError);
          }
        }

        let uploadedUrl = null;

        try {
          const userId = await getUserId?.();
          uploadedUrl = await uploadPlantPhoto?.(file, userId || "anonymous");

          if (!uploadedUrl) {
            console.warn("Upload completed but no public URL was returned.");
          }
        } catch (uploadError) {
          console.error("Upload error:", uploadError);
          toast.error("Photo upload failed. Plant can still be saved without an image.");
        }

        enriched.push({
          ...plantData,
          preview_url: previewUrl,
          photo_url: uploadedUrl || null,
        });
      }

      setResults(enriched);
    } catch (error) {
      console.error("Identify error:", error);
      toast.error(error.message || "Unable to identify plant right now.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
        {previewUrl ? (
          <div className="space-y-4">
            <img
              src={previewUrl}
              alt="Plant preview"
              className="max-h-80 w-full rounded-2xl object-cover"
            />

            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={identifyPlantFromImage} disabled={loading}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Leaf className="mr-2 h-4 w-4" />
                )}
                {loading ? "Identifying..." : "Identify Plant"}
              </Button>

              <Button variant="outline" onClick={clearSelection}>
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
              <Camera className="h-7 w-7 text-green-600" />
            </div>

            <div>
              <p className="font-medium text-slate-900">Upload a plant photo</p>
              <p className="text-sm text-slate-500">
                Take or upload a clear picture to identify your plant.
              </p>
            </div>

            <Button onClick={() => fileRef.current?.click()}>
              <Upload className="mr-2 h-4 w-4" />
              Choose Photo
            </Button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="space-y-3"
          >
            {results.map((result, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {result.common_name}
                    </h3>
                    <p className="text-sm italic text-slate-500">
                      {result.scientific_name || "Unknown species"}
                    </p>
                  </div>

                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                    {Math.round((result.confidence || 0) * 100)}%
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  {result.description || "No description available."}
                </p>

                <div className="mt-4 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => onSavePlant?.(result, result.photo_url)}
                  >
                    Save Plant
                  </Button>
                </div>

                {!result.photo_url && (
                  <p className="mt-2 text-xs text-amber-600">
                    Image upload did not complete, so this plant will save without
                    a permanent photo URL.
                  </p>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}