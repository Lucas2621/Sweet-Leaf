import React, { useEffect, useState } from "react";
import PlantIdentifier from "@/components/identify/PlantIdentifier";
import { supabase } from "@/lib/supabaseClient";

function PlantCard({ plant, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      {plant.image_url && !plant.image_url.startsWith("blob:") ? (
        <img
          src={plant.image_url}
          alt={plant.common_name || "Plant"}
          className="h-52 w-full object-cover"
          onError={(e) => {
            console.error("Image failed to load:", plant.image_url);
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="flex h-52 items-center justify-center bg-slate-100 text-slate-400">
          No image
        </div>
      )}

      <div className="space-y-4 p-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {plant.common_name || "Unnamed Plant"}
          </h3>
          <p className="text-sm italic text-slate-500">
            {plant.scientific_name || "Unknown species"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm text-slate-700">
          <div>
            <span className="font-medium">Type:</span>{" "}
            {plant.plant_type || "Unknown"}
          </div>
          <div>
            <span className="font-medium">Difficulty:</span>{" "}
            {plant.difficulty || "Unknown"}
          </div>
          <div>
            <span className="font-medium">Sunlight:</span>{" "}
            {plant.sunlight || "Unknown"}
          </div>
          <div>
            <span className="font-medium">Water:</span>{" "}
            {plant.watering_interval_days
              ? `Every ${plant.watering_interval_days} days`
              : "Unknown"}
          </div>
        </div>

        <p className="line-clamp-4 text-sm leading-6 text-slate-600">
          {plant.description || "No description available."}
        </p>

        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onEdit(plant)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(plant.id)}
            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function EditPlantModal({ plant, form, setForm, onClose, onSave, saving }) {
  if (!plant) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Edit Plant</h3>
            <p className="text-sm text-slate-500">
              Update saved plant details
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Common Name</label>
            <input
              value={form.common_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, common_name: e.target.value }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Scientific Name</label>
            <input
              value={form.scientific_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, scientific_name: e.target.value }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Plant Type</label>
            <input
              value={form.plant_type}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, plant_type: e.target.value }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Difficulty</label>
            <input
              value={form.difficulty}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, difficulty: e.target.value }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Sunlight</label>
            <input
              value={form.sunlight}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sunlight: e.target.value }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Watering Interval (days)
            </label>
            <input
              type="number"
              value={form.watering_interval_days}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  watering_interval_days: e.target.value,
                }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [plants, setPlants] = useState([]);
  const [loadingPlants, setLoadingPlants] = useState(true);

  const [editingPlant, setEditingPlant] = useState(null);
  const [editForm, setEditForm] = useState({
    common_name: "",
    scientific_name: "",
    plant_type: "",
    difficulty: "",
    sunlight: "",
    watering_interval_days: "",
    description: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const loadPlants = async () => {
    setLoadingPlants(true);

    const { data, error } = await supabase
      .from("plants")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading plants:", error);
    } else {
      setPlants(data || []);
    }

    setLoadingPlants(false);
  };

  useEffect(() => {
    loadPlants();
  }, []);

  const handleSavePlant = async (plant, imageUrl) => {
    const safeImageUrl =
      imageUrl && !imageUrl.startsWith("blob:") ? imageUrl : null;

    const { error } = await supabase.from("plants").insert([
      {
        common_name: plant.common_name,
        scientific_name: plant.scientific_name,
        plant_type: plant.plant_type,
        difficulty: plant.difficulty,
        sunlight: Array.isArray(plant.sunlight)
          ? plant.sunlight.join(", ")
          : plant.sunlight,
        watering_interval_days: plant.watering_interval_days,
        fertilize_interval_days: plant.fertilize_interval_days,
        description: plant.description,
        image_url: safeImageUrl,
      },
    ]);

    if (error) {
      console.error(error);
      alert("Error saving plant");
      return;
    }

    await loadPlants();
  };

  const handleDeletePlant = async (plantId) => {
    const confirmed = window.confirm("Delete this plant?");
    if (!confirmed) return;

    const { error } = await supabase.from("plants").delete().eq("id", plantId);

    if (error) {
      console.error("Delete error:", error);
      alert("Could not delete plant.");
      return;
    }

    setPlants((prev) => prev.filter((plant) => plant.id !== plantId));
  };

  const openEditModal = (plant) => {
    setEditingPlant(plant);
    setEditForm({
      common_name: plant.common_name || "",
      scientific_name: plant.scientific_name || "",
      plant_type: plant.plant_type || "",
      difficulty: plant.difficulty || "",
      sunlight: plant.sunlight || "",
      watering_interval_days: plant.watering_interval_days || "",
      description: plant.description || "",
    });
  };

  const handleUpdatePlant = async () => {
    if (!editingPlant) return;

    setSavingEdit(true);

    const { error } = await supabase
      .from("plants")
      .update({
        common_name: editForm.common_name,
        scientific_name: editForm.scientific_name,
        plant_type: editForm.plant_type,
        difficulty: editForm.difficulty,
        sunlight: editForm.sunlight,
        watering_interval_days: editForm.watering_interval_days
          ? Number(editForm.watering_interval_days)
          : null,
        description: editForm.description,
      })
      .eq("id", editingPlant.id);

    setSavingEdit(false);

    if (error) {
      console.error("Update error:", error);
      alert("Could not update plant.");
      return;
    }

    setEditingPlant(null);
    await loadPlants();
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-gradient-to-r from-green-600 to-emerald-500 p-8 text-white shadow-lg">
          <h1 className="text-3xl font-bold">Sweet Leaf</h1>
          <p className="mt-2 max-w-2xl text-sm text-green-50 sm:text-base">
            Identify plants and grow your Sweet Leaf garden.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">
            Identify a Plant
          </h2>
          <PlantIdentifier onSavePlant={handleSavePlant} />
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">My Garden</h2>
              <p className="text-sm text-slate-500">
                {plants.length} saved {plants.length === 1 ? "plant" : "plants"}
              </p>
            </div>
          </div>

          {loadingPlants ? (
            <div className="rounded-2xl bg-slate-50 p-8 text-center text-slate-500">
              Loading plants...
            </div>
          ) : plants.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <p className="text-lg font-medium text-slate-700">
                No saved plants yet
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Identify and save your first plant to start your garden.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {plants.map((plant) => (
                <PlantCard
                  key={plant.id}
                  plant={plant}
                  onEdit={openEditModal}
                  onDelete={handleDeletePlant}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <EditPlantModal
        plant={editingPlant}
        form={editForm}
        setForm={setEditForm}
        onClose={() => setEditingPlant(null)}
        onSave={handleUpdatePlant}
        saving={savingEdit}
      />
    </main>
  );
}