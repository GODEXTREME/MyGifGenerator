import { GifFrame, BgEngine } from './types';

// --- Color-based engine ---

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function removeBackgroundByColor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  threshold: number
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const corners = [
    [data[0], data[1], data[2]],
    [data[(width - 1) * 4], data[(width - 1) * 4 + 1], data[(width - 1) * 4 + 2]],
    [data[(height - 1) * width * 4], data[(height - 1) * width * 4 + 1], data[(height - 1) * width * 4 + 2]],
    [data[((height - 1) * width + width - 1) * 4], data[((height - 1) * width + width - 1) * 4 + 1], data[((height - 1) * width + width - 1) * 4 + 2]],
  ];

  const bgR = Math.round(corners.reduce((s, c) => s + c[0], 0) / corners.length);
  const bgG = Math.round(corners.reduce((s, c) => s + c[1], 0) / corners.length);
  const bgB = Math.round(corners.reduce((s, c) => s + c[2], 0) / corners.length);

  for (let i = 0; i < data.length; i += 4) {
    if (colorDistance(data[i], data[i + 1], data[i + 2], bgR, bgG, bgB) < threshold) {
      data[i + 3] = 0;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

// --- AI engine ---

async function removeBackgroundAI(imageBlob: Blob): Promise<HTMLImageElement> {
  const { removeBackground } = await import('@imgly/background-removal');
  const resultBlob = await removeBackground(imageBlob);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(resultBlob);
  });
}

// --- Main export ---

function drawImageLetterboxed(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number
) {
  const scale = Math.min(targetWidth / img.width, targetHeight / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const offsetX = (targetWidth - drawW) / 2;
  const offsetY = (targetHeight - drawH) / 2;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

export async function drawFrameToCanvas(
  frame: GifFrame,
  targetWidth: number,
  targetHeight: number,
  removeBackground = false,
  bgEngine: BgEngine = 'color',
  backgroundThreshold = 30
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d')!;

  if (removeBackground && bgEngine === 'ai') {
    // AI engine: remove background first, then draw transparent result onto canvas
    const processedImg = await removeBackgroundAI(frame.file);
    ctx.drawImage(processedImg, 0, 0, targetWidth, targetHeight);
    URL.revokeObjectURL(processedImg.src);
  } else {
    // Load original image
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = frame.objectUrl;
    });

    if (!removeBackground) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    drawImageLetterboxed(ctx, img, targetWidth, targetHeight);

    if (removeBackground && bgEngine === 'color') {
      removeBackgroundByColor(ctx, targetWidth, targetHeight, backgroundThreshold);
    }
  }

  return canvas;
}
