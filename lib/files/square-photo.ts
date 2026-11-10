/** The longest side a profile photo is stored at: sharp at 2x on the 160px profile card. */
export const PHOTO_SIZE = 512;

/** The centred square that fills a square frame without stretching, like CSS object-fit: cover. */
export function coverCrop(width: number, height: number) {
  const side = Math.min(width, height);
  return { sx: Math.round((width - side) / 2), sy: Math.round((height - side) / 2), side };
}

/**
 * Crop a photo to a centred square and shrink it to PHOTO_SIZE as a JPEG, in the browser.
 * A 6 MB phone photo becomes about 50 KB, and orientation from the camera is applied.
 */
export async function squarePhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const { sx, sy, side } = coverCrop(bitmap.width, bitmap.height);
    const out = Math.min(PHOTO_SIZE, side);
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, out, out);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Couldn't encode photo"))), "image/jpeg", 0.86),
    );
  } finally {
    bitmap.close();
  }
}
