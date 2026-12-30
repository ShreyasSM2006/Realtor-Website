import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env, isCloudinaryConfigured } from "../config/env.js";
import { AppError } from "../utils/errors.js";

export const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export interface UploadedAsset {
  storageKey: string;
  imageUrl: string;
  provider: "CLOUDINARY" | "LOCAL";
}

export function getStorageMode(): "CLOUDINARY" | "LOCAL" {
  return isCloudinaryConfigured ? "CLOUDINARY" : "LOCAL";
}

export async function uploadImageBuffer(
  file: Express.Multer.File,
  reqBaseUrl: string
): Promise<UploadedAsset> {
  const ext = MIME_TO_EXT[file.mimetype];
  if (!ext) {
    throw new AppError(
      400,
      "Unsupported image format. Please upload JPG, PNG, WebP, or AVIF."
    );
  }

  if (isCloudinaryConfigured) {
    const publicId = `${env.CLOUDINARY_FOLDER}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
    const result = await new Promise<{ public_id: string; secure_url: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            public_id: publicId,
            resource_type: "image",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          },
          (error, uploaded) => {
            if (error || !uploaded) {
              reject(error || new Error("Cloudinary upload failed"));
              return;
            }
            resolve({
              public_id: uploaded.public_id,
              secure_url: uploaded.secure_url,
            });
          }
        );
        stream.end(file.buffer);
      }
    );

    return {
      storageKey: result.public_id,
      imageUrl: result.secure_url,
      provider: "CLOUDINARY",
    };
  }

  // Local persistent disk fallback (ideal for local dev; configure Cloudinary for serverless/ephemeral hosting)
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const fileName = `sm-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const targetPath = path.join(LOCAL_UPLOAD_DIR, fileName);
  await fs.writeFile(targetPath, file.buffer);

  const base = env.PUBLIC_API_URL || reqBaseUrl;
  return {
    storageKey: `local:${fileName}`,
    imageUrl: `${base}/uploads/${fileName}`,
    provider: "LOCAL",
  };
}

export async function deleteStoredAsset(
  storageKey: string,
  provider: string
): Promise<void> {
  try {
    if (provider === "CLOUDINARY" && isCloudinaryConfigured) {
      await cloudinary.uploader.destroy(storageKey, { resource_type: "image" });
      return;
    }

    if (provider === "LOCAL" || storageKey.startsWith("local:")) {
      const fileName = path.basename(storageKey.replace(/^local:/, ""));
      const fullPath = path.join(LOCAL_UPLOAD_DIR, fileName);
      await fs.unlink(fullPath).catch(() => undefined);
    }
  } catch (err) {
    console.warn(`Warning: failed to remove stored asset ${storageKey}:`, err);
  }
}
