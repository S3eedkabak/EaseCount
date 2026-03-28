/**
 * Improves OCR on photos: upscale small images, grayscale, contrast stretch.
 * Keeps text clearer for Tesseract without heavy binarization (which can destroy diacritics).
 */

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load image"));
    };
    img.src = url;
  });
}

/**
 * @param {File | Blob} file
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function preprocessImageForOcr(file) {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;

  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (!w || !h) return canvas;

  const minTarget = 1600;
  const maxTarget = 2800;
  let scale = 1;
  if (w < minTarget) {
    scale = Math.min(2.5, minTarget / w);
  }
  if (w * scale > maxTarget) {
    scale = maxTarget / w;
  }

  w = Math.round(w * scale);
  h = Math.round(h * scale);
  canvas.width = w;
  canvas.height = h;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const grays = new Float32Array(w * h);
  let min = 255;
  let max = 0;
  let i = 0;
  for (let p = 0; p < d.length; p += 4) {
    const g = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
    grays[i] = g;
    min = Math.min(min, g);
    max = Math.max(max, g);
    i += 1;
  }
  const range = max - min || 1;
  const boost = 1.15;
  i = 0;
  for (let p = 0; p < d.length; p += 4) {
    let v = ((grays[i] - min) / range) * 255;
    v = Math.min(255, Math.max(0, (v - 128) * boost + 128));
    const o = Math.round(v);
    d[p] = o;
    d[p + 1] = o;
    d[p + 2] = o;
    d[p + 3] = 255;
    i += 1;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}
