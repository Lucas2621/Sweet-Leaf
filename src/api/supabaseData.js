import { supabase } from "@/lib/supabaseClient";

const BUCKET_NAME = "plant-photos";

export async function getUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Error getting user:", error);
    return null;
  }

  return data?.user?.id ?? null;
}

function getSafeFileExt(file) {
  const originalExt = file?.name?.split(".").pop()?.toLowerCase();

  if (originalExt) return originalExt;

  const mimeMap = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };

  return mimeMap[file?.type] || "jpg";
}

function buildFilePath(userId, fileExt) {
  const safeUserId = userId || "anonymous";
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 10);

  return `${safeUserId}/${timestamp}-${random}.${fileExt}`;
}

export async function uploadPlantPhoto(file, userId = "anonymous") {
  if (!file) {
    console.warn("uploadPlantPhoto called with no file");
    return null;
  }

  const fileExt = getSafeFileExt(file);
  const filePath = buildFilePath(userId, fileExt);

  console.log("Uploading file to bucket:", BUCKET_NAME);
  console.log("Uploading file path:", filePath);
  console.log("File info:", {
    name: file.name,
    type: file.type,
    size: file.size,
  });

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "image/jpeg",
    });

  if (uploadError) {
    console.error("Error uploading photo:", uploadError);
    throw new Error(uploadError.message || "Photo upload failed.");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);

  console.log("Generated public URL:", publicUrl);

  if (!publicUrl) {
    throw new Error("Upload succeeded, but no public URL was returned.");
  }

  return publicUrl;
}

export async function testPlantPhotoUrl(url) {
  if (!url) return false;

  try {
    const response = await fetch(url, { method: "HEAD" });
    return response.ok;
  } catch (error) {
    console.error("Error testing photo URL:", error);
    return false;
  }
}