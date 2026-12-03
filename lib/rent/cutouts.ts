// Pieces with a clean cutout in public/gear/<barcode>.png (vendor photo had a background or a bad crop).
const CUTOUT_BARCODES = new Set(["CAM-0005", "LGT-0069", "GRP-0006"]);

/** The photo the shop shows for a piece: our cutout when there is one, else the stored vendor photo. */
export function shopPhoto(barcode: string, imageUrl: string | null) {
  return CUTOUT_BARCODES.has(barcode) ? `/gear/${barcode}.png` : imageUrl;
}
