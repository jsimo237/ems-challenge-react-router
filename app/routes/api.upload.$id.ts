import type { ActionFunctionArgs } from "react-router";
import { saveFile, deleteFile, ensureMediaDir } from "~/utils/mediaManager";

export async function action({ params, request }: ActionFunctionArgs) {

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const employeeId = parseInt(params.id!);

  ensureMediaDir(employeeId);

  if (isNaN(employeeId)) {
    return Response.json({ error: "Invalid employee ID" }, { status: 400 });
  }

  try {
    const formData = await request.formData();
    const mediaType = formData.get("mediaType") as "photo" | "cv" | "id";
    const file = formData.get("file") as File;
    const oldFileUrl = formData.get("oldFileUrl") as string;

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 });
    }

    if (!["photo", "cv", "id"].includes(mediaType)) {
      return Response.json({ error: "Invalid media type" }, { status: 400 });
    }

    // Delete old file if exists
    if (oldFileUrl) {
      deleteFile(oldFileUrl);
    }

    // Save new file
    const fileUrl = await saveFile(file, mediaType, employeeId);

    return Response.json({
              success: true,
              fileUrl,
              mediaType
            });
  } catch (error) {
    console.error("Error uploading file:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to upload file";
    return Response.json({ error: errorMessage }, { status: 500 });
  }
}
