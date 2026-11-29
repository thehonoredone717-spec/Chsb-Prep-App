import { PHOTO_URL_MAX_LEN } from '../firebase';

const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const ALLOWED_MIME_PREFIX = 'image/';

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('IMAGE_LOAD_FAILED'));
    };
    img.src = objectUrl;
  });
}

function renderCroppedSquare(
  img: HTMLImageElement,
  size: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;
  const cropSize = Math.max(1, Math.min(srcWidth, srcHeight));
  const sx = Math.max(0, Math.floor((srcWidth - cropSize) / 2));
  const sy = Math.max(0, Math.floor((srcHeight - cropSize) / 2));

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size);

  return canvas.toDataURL(mimeType, quality);
}

/**
 * Center-crops and compresses an uploaded avatar image into a small square
 * WebP/JPEG data URL guaranteed to stay well below PHOTO_URL_MAX_LEN (60KB).
 */
export async function compressAvatarFile(file: File): Promise<string> {
  if (!file.type || !file.type.startsWith(ALLOWED_MIME_PREFIX)) {
    throw new Error('INVALID_FILE_TYPE');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const img = await loadImageFromFile(file);
  const attempts: Array<{ size: number; mime: 'image/webp' | 'image/jpeg'; quality: number }> = [
    { size: 192, mime: 'image/webp', quality: 0.85 },
    { size: 192, mime: 'image/jpeg', quality: 0.82 },
    { size: 160, mime: 'image/jpeg', quality: 0.78 },
    { size: 128, mime: 'image/jpeg', quality: 0.72 },
    { size: 96, mime: 'image/jpeg', quality: 0.65 },
  ];

  for (const step of attempts) {
    const dataUrl = renderCroppedSquare(img, step.size, step.mime, step.quality);
    if (
      dataUrl &&
      dataUrl.length <= PHOTO_URL_MAX_LEN &&
      /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)
    ) {
      return dataUrl;
    }
  }

  throw new Error('COMPRESSION_TOO_LARGE');
}
