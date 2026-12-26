/**
 * Compresses an image File into WebP format on the client before upload.
 * Preserves aspect ratio, skips animated GIFs, and never upscales small images.
 */
export async function compressImageToWebp(
  file,
  options = {},
) {
  const { maxDimension = 1600, quality = 0.82 } = options;

  if (typeof window === 'undefined' || !file || !file.type?.startsWith('image/')) {
    return file;
  }

  if (file.type === 'image/gif') {
    return file;
  }

  try {
    let width = 0;
    let height = 0;
    let drawSource = null;
    let bitmap = null;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      drawSource = bitmap;
    } else {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        const url = URL.createObjectURL(file);
        el.onload = () => {
          URL.revokeObjectURL(url);
          resolve(el);
        };
        el.onerror = (err) => {
          URL.revokeObjectURL(url);
          reject(err);
        };
        el.src = url;
      });
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
      drawSource = img;
    }

    if (!width || !height || !drawSource) {
      if (bitmap) bitmap.close();
      return file;
    }

    let targetWidth = width;
    let targetHeight = height;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      targetWidth = Math.max(1, Math.round(width * ratio));
      targetHeight = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      if (bitmap) bitmap.close();
      return file;
    }

    ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);
    if (bitmap) bitmap.close();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality),
    );

    if (!blob || blob.size === 0) {
      return file;
    }

    if (file.type === 'image/webp' && blob.size >= file.size) {
      return file;
    }

    const baseName = (file.name || 'image').replace(/\.[^/.]+$/, '') || 'image';
    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
