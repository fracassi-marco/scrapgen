import sharp from "sharp";

const BACKGROUND_TOLERANCE = 38;
const MIN_BACKGROUND_FRACTION = 0.5;
const MIN_OBJECT_COVERAGE = 0.02;
const MAX_OBJECT_COVERAGE = 0.95;
const EDGE_BLUR = 1.2;
const EDGE_DILATION = 3;

export type ObjectMask = Readonly<{
  /** 1200×1200 RGBA PNG: opaque on the object, transparent on the background. */
  png: Buffer;
  /** Object pixels divided by canvas pixels, between 0 and 1. */
  coverage: number;
}>;

/**
 * Segments the photographed object from a studio-style background (flood fill
 * from the borders over the border colour). Returns null when the photo does
 * not look like a product shot on a uniform background, so the caller keeps the
 * plain rectangular region instead of guessing.
 */
export async function detectObjectMask(
  image: Uint8Array,
  size: number,
): Promise<ObjectMask | null> {
  const { data, info } = await sharp(image)
    .rotate()
    .resize(size, size, { fit: "contain", background: "#f2ece2" })
    .flatten({ background: "#f2ece2" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const channels = info.channels;
  if (width < 2 || height < 2 || channels < 3) {
    return null;
  }

  const background = readBorderColour(data, width, height, channels);
  if (!background) {
    return null;
  }

  const total = width * height;
  const isBackground = floodFillBackground(
    data,
    width,
    height,
    channels,
    background,
  );

  let backgroundPixels = 0;
  for (let index = 0; index < total; index += 1) {
    if (isBackground[index] === 1) {
      backgroundPixels += 1;
    }
  }

  const objectPixels = total - backgroundPixels;
  const coverage = objectPixels / total;
  if (
    backgroundPixels / total < MIN_BACKGROUND_FRACTION ||
    coverage < MIN_OBJECT_COVERAGE ||
    coverage > MAX_OBJECT_COVERAGE
  ) {
    return null;
  }

  const rgba = Buffer.alloc(total * 4);
  const objectPixelsMask = new Uint8Array(total);
  for (let index = 0; index < total; index += 1) {
    objectPixelsMask[index] = isBackground[index] === 1 ? 0 : 1;
  }
  // Grow the silhouette by a few pixels so the fabric also covers the
  // anti-aliased rim of the photo instead of leaving a light halo.
  const silhouette = dilate(objectPixelsMask, width, height, EDGE_DILATION);

  for (let index = 0; index < total; index += 1) {
    const offset = index * 4;
    rgba[offset] = 255;
    rgba[offset + 1] = 255;
    rgba[offset + 2] = 255;
    rgba[offset + 3] = silhouette[index] === 1 ? 255 : 0;
  }

  const png = await sharp(rgba, {
    raw: { width, height, channels: 4 },
  })
    .blur(EDGE_BLUR)
    .png()
    .toBuffer();

  return { png, coverage };
}

type Rgb = Readonly<{ r: number; g: number; b: number }>;

function readBorderColour(
  data: Buffer,
  width: number,
  height: number,
  channels: number,
): Rgb | null {
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  const ring = 2;

  const sample = (x: number, y: number): void => {
    const offset = (y * width + x) * channels;
    r += data[offset] ?? 0;
    g += data[offset + 1] ?? 0;
    b += data[offset + 2] ?? 0;
    count += 1;
  };

  for (let x = 0; x < width; x += 1) {
    for (let d = 0; d < ring; d += 1) {
      sample(x, d);
      sample(x, height - 1 - d);
    }
  }
  for (let y = ring; y < height - ring; y += 1) {
    for (let d = 0; d < ring; d += 1) {
      sample(d, y);
      sample(width - 1 - d, y);
    }
  }

  if (count === 0) {
    return null;
  }
  return { r: r / count, g: g / count, b: b / count };
}

function floodFillBackground(
  data: Buffer,
  width: number,
  height: number,
  channels: number,
  background: Rgb,
): Uint8Array {
  const total = width * height;
  const isBackground = new Uint8Array(total);
  const stack = new Int32Array(total);
  let stackSize = 0;

  const matchesBackground = (index: number): boolean => {
    const offset = index * channels;
    return (
      Math.abs((data[offset] ?? 0) - background.r) <= BACKGROUND_TOLERANCE &&
      Math.abs((data[offset + 1] ?? 0) - background.g) <=
        BACKGROUND_TOLERANCE &&
      Math.abs((data[offset + 2] ?? 0) - background.b) <= BACKGROUND_TOLERANCE
    );
  };

  const push = (index: number): void => {
    if (isBackground[index] === 0 && matchesBackground(index)) {
      isBackground[index] = 2; // queued
      stack[stackSize] = index;
      stackSize += 1;
    }
  };

  for (let x = 0; x < width; x += 1) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y += 1) {
    push(y * width);
    push(y * width + width - 1);
  }

  while (stackSize > 0) {
    stackSize -= 1;
    const index = stack[stackSize];
    if (index === undefined) {
      continue;
    }
    isBackground[index] = 1;

    const x = index % width;
    if (x > 0) {
      push(index - 1);
    }
    if (x < width - 1) {
      push(index + 1);
    }
    if (index >= width) {
      push(index - width);
    }
    if (index < total - width) {
      push(index + width);
    }
  }

  // Queued-but-never-visited pixels stay at 2: treat them as background too.
  for (let index = 0; index < total; index += 1) {
    if (isBackground[index] === 2) {
      isBackground[index] = 1;
    }
  }

  return isBackground;
}

function dilate(
  mask: Uint8Array,
  width: number,
  height: number,
  radius: number,
): Uint8Array {
  let current: Uint8Array = mask;
  let next: Uint8Array = new Uint8Array(mask.length);

  for (let pass = 0; pass < radius; pass += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x;
        const up = y > 0 ? current[index - width] : 0;
        const down = y < height - 1 ? current[index + width] : 0;
        const left = x > 0 ? current[index - 1] : 0;
        const right = x < width - 1 ? current[index + 1] : 0;
        next[index] =
          current[index] === 1 ||
          up === 1 ||
          down === 1 ||
          left === 1 ||
          right === 1
            ? 1
            : 0;
      }
    }

    const swap = current;
    current = next;
    next = swap;
  }

  return current;
}
