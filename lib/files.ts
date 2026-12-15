import type { StoredFile } from "@/lib/types";

/** Browser storage holds about 5 MB in total, so each saved file has to stay small. */
export const MAX_FILE_BYTES = 800 * 1024;
const SHRINK_ABOVE = 150 * 1024;
const MAX_SIDE = 1000;

const readFile = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

async function shrinkPhoto(file: File): Promise<File> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.8));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
}

/** Reads a file for saving. Returns null when it is too large even after shrinking. */
export async function prepareFile(file: File): Promise<StoredFile | null> {
  let ready = file;
  if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size > SHRINK_ABOVE) {
    ready = await shrinkPhoto(file);
  }
  if (ready.size > MAX_FILE_BYTES) return null;
  return { name: ready.name, size: ready.size, data: await readFile(ready) };
}
