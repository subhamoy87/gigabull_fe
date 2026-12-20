import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Converts an image File, Blob, Image URL, or Base64 string to a resized WEBP Data URL using HTML5 Canvas.
 * @param {File|Blob|string} imageSource - The input image file, blob, or URL string
 * @param {number|{quality?: number, maxDimension?: number}} options - Quality (0-1, default 0.85) or options object
 * @returns {Promise<string>} - Resolves with data:image/webp;base64,... string
 */
export const convertImageToWebP = (imageSource, options = 0.85) => {
  const quality = typeof options === 'number' ? options : (options?.quality ?? 0.85);
  const maxDimension = typeof options === 'object' && options?.maxDimension ? options.maxDimension : 1200;

  return new Promise((resolve, reject) => {
    if (!imageSource) {
      return reject(new Error('No image source provided'));
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const cleanUp = () => {
      img.onload = null;
      img.onerror = null;
    };

    img.onload = () => {
      try {
        const srcWidth = img.naturalWidth || img.width || 800;
        const srcHeight = img.naturalHeight || img.height || 600;

        // If already a WebP data URL within the target dimensions, avoid re-encoding
        if (
          typeof imageSource === 'string' &&
          imageSource.startsWith('data:image/webp;base64,') &&
          srcWidth <= maxDimension &&
          srcHeight <= maxDimension
        ) {
          cleanUp();
          return resolve(imageSource);
        }

        const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
        const targetWidth = Math.max(1, Math.round(srcWidth * scale));
        const targetHeight = Math.max(1, Math.round(srcHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const webpDataUrl = canvas.toDataURL('image/webp', quality);
        cleanUp();
        resolve(webpDataUrl);
      } catch (err) {
        cleanUp();
        reject(err);
      }
    };

    img.onerror = () => {
      cleanUp();
      reject(new Error('Failed to load image for WebP canvas conversion'));
    };

    if (imageSource instanceof File || imageSource instanceof Blob) {
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.onerror = (err) => {
        cleanUp();
        reject(err);
      };
      reader.readAsDataURL(imageSource);
    } else if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else {
      cleanUp();
      reject(new Error('Invalid image source type'));
    }
  });
};

/**
 * Converts a base64 data URL into a binary Blob for direct upload to object storage (CDN).
 * @param {string} dataUrl - Base64 data URL
 * @returns {Blob}
 */
export const dataUrlToBlob = (dataUrl) => {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
};


