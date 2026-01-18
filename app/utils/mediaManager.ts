import * as fs from "fs";
import * as path from "path";

const MEDIA_DIR = path.join(process.cwd(), "public/uploads/employees");
const ALLOWED_TYPES = {
  photo: ["image/jpeg", "image/png", "image/webp"],
  cv: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  id: ["image/jpeg", "image/png", "image/webp", "application/pdf"]
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export interface MediaUrls {
  photo?: string;
  cv?: string;
  id?: string;
}

/**
 * Ensure media directory exists
 */
export function ensureMediaDir(employeeId = null) {
  const baseDir = employeeId ? `${MEDIA_DIR}/${employeeId}` : MEDIA_DIR ;
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }

  return baseDir;
}

/**
 * Save uploaded file and return URL
 */
export async function saveFile(
  file: File,
  mediaType: "photo" | "cv" | "id",
  employeeId: number
): Promise<string> {
 const baseDir = ensureMediaDir(employeeId);

  // Validate file type
  if (!ALLOWED_TYPES[mediaType].includes(file.type)) {
    throw new Error(`Invalid file type for ${mediaType}`);
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large. Maximum size: 5MB`);
  }

  console.log("filename = ",file)

  // Generate unique filename
  const ext = getFileExtension(file.type);
  const timestamp = Date.now();
 // const filename = file.filename;
  const filename = `${employeeId}-${mediaType}-${timestamp}${ext}`;
  const filePath = path.join(baseDir, filename);



  // Save file
  const buffer = await file.arrayBuffer();
  fs.writeFileSync(filePath, Buffer.from(buffer));

  // Return relative URL for public access
  return `/uploads/employees/${employeeId}/${filename}`;
}

/**
 * Delete file from filesystem
 */
export function deleteFile(fileUrl: string) {
  if (!fileUrl) return;

  const filename = path.basename(fileUrl);
  const filePath = path.join(MEDIA_DIR, filename);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

/**
 * Delete all files for an employee
 */
export function deleteEmployeeMedia(medias: MediaUrls) {
  if (!medias) return;

  if (medias.photo) deleteFile(medias.photo);
  if (medias.cv) deleteFile(medias.cv);
  if (medias.id) deleteFile(medias.id);
}

/**
 * Get file extension based on MIME type
 */
function getFileExtension(mimeType: string): string {
  const extensions: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx"
  };
  return extensions[mimeType] || ".bin";
}
