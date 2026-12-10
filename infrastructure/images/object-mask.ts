import sharp from "sharp";

const BACKGROUND_TOLERANCE = 38;
const MIN_BACKGROUND_FRACTION = 0.5;

type SegmentationOptions = Readonly<{
  /** Max per-channel distance from a border colour to count as background. */
  tolerance: number;
  minBackgroundFraction: number;
  /**
   * Also grow through smooth gradients (shadows, lit/unlit panels): a pixel
   * joins the background when it differs from the neighbour it was reached
   * from by at most this much and is still within `gradientReach` of a border
   * colour. 0 disables it.
   */
  gradientStep: number;
  gradientReach: number;
  /** Tolerance for background pockets enclosed by the object (strap loops). */
  enclosedTolerance: number;
}>;

const STRICT: SegmentationOptions = {
  tolerance: BACKGROUND_TOLERANCE,
  minBackgroundFraction: MIN_BACKGROUND_FRACTION,
  gradientStep: 0,
  gradientReach: 0,
  enclosedTolerance: BACKGROUND_TOLERANCE,
};
/** Used when the user explicitly asks to cut the object out: more forgiving. */
const LENIENT: SegmentationOptions = {
  tolerance: 30,
  minBackgroundFraction: 0.2,
  gradientStep: 12,
  gradientReach: 55,
  enclosedTolerance: 40,
};
const MIN_OBJECT_COVERAGE = 0.02;
const MAX_OBJECT_COVERAGE = 0.95;
/**
 * Enclosed areas of background colour (the gap inside a backpack handle, a ring)
 * at least this fraction of the canvas are treated as background too. Smaller
 * light patches are assumed to be part of the object (a print, a highlight).
 */
const MIN_HOLE_FRACTION = 0.002;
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

  const segmentation = segmentBackground(
    data,
    width,
    height,
    channels,
    STRICT,
  );
  if (!segmentation) {
    return null;
  }
  const { isBackground, coverage } = segmentation;
  const total = width * height;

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

type Segmentation = Readonly<{
  /** 1 on background pixels, 0 on the object. */
  isBackground: Uint8Array;
  coverage: number;
}>;

function segmentBackground(
  data: Buffer,
  width: number,
  height: number,
  channels: number,
  options: SegmentationOptions,
): Segmentation | null {
  const palette = readBorderPalette(data, width, height, channels);
  if (palette.length === 0) {
    return null;
  }

  const total = width * height;
  const isBackground = floodFillBackground(
    data,
    width,
    height,
    channels,
    palette,
    options,
  );
  markEnclosedBackground(
    isBackground,
    data,
    width,
    height,
    channels,
    palette,
    options.enclosedTolerance,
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
    backgroundPixels / total < options.minBackgroundFraction ||
    coverage < MIN_OBJECT_COVERAGE ||
    coverage > MAX_OBJECT_COVERAGE
  ) {
    return null;
  }

  return { isBackground, coverage };
}

type Rgb = Readonly<{ r: number; g: number; b: number }>;

/**
 * The dominant colours along the photo border (quantised in 32-level bins, each
 * covering at least 1% of the border): a backdrop made of panels, a floor and a
 * wall has several, a seamless sheet just one.
 */
function readBorderPalette(
  data: Buffer,
  width: number,
  height: number,
  channels: number,
): Rgb[] {
  const bins = new Map<number, { r: number; g: number; b: number; n: number }>();
  let samples = 0;
  const ring = 2;

  const sample = (x: number, y: number): void => {
    const offset = (y * width + x) * channels;
    const r = data[offset] ?? 0;
    const g = data[offset + 1] ?? 0;
    const b = data[offset + 2] ?? 0;
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const bin = bins.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    bin.r += r;
    bin.g += g;
    bin.b += b;
    bin.n += 1;
    bins.set(key, bin);
    samples += 1;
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

  const palette: Rgb[] = [];
  for (const bin of bins.values()) {
    if (bin.n >= samples * 0.01) {
      palette.push({ r: bin.r / bin.n, g: bin.g / bin.n, b: bin.b / bin.n });
    }
  }
  return palette;
}

/** Smallest per-channel distance from the pixel to any palette colour. */
function paletteDistance(
  data: Buffer,
  offset: number,
  palette: readonly Rgb[],
): number {
  const r = data[offset] ?? 0;
  const g = data[offset + 1] ?? 0;
  const b = data[offset + 2] ?? 0;
  let best = Number.POSITIVE_INFINITY;
  for (const colour of palette) {
    const distance = Math.max(
      Math.abs(r - colour.r),
      Math.abs(g - colour.g),
      Math.abs(b - colour.b),
    );
    if (distance < best) {
      best = distance;
    }
  }
  return best;
}

function floodFillBackground(
  data: Buffer,
  width: number,
  height: number,
  channels: number,
  palette: readonly Rgb[],
  options: SegmentationOptions,
): Uint8Array {
  const total = width * height;
  const isBackground = new Uint8Array(total);
  const stack = new Int32Array(total);
  let stackSize = 0;

  const step = (from: number, to: number): number => {
    const a = from * channels;
    const b = to * channels;
    return Math.max(
      Math.abs((data[a] ?? 0) - (data[b] ?? 0)),
      Math.abs((data[a + 1] ?? 0) - (data[b + 1] ?? 0)),
      Math.abs((data[a + 2] ?? 0) - (data[b + 2] ?? 0)),
    );
  };

  const joinsBackground = (index: number, from: number): boolean => {
    const distance = paletteDistance(data, index * channels, palette);
    if (distance <= options.tolerance) {
      return true;
    }
    return (
      options.gradientStep > 0 &&
      from >= 0 &&
      distance <= options.gradientReach &&
      step(from, index) <= options.gradientStep
    );
  };

  const push = (index: number, from: number): void => {
    if (isBackground[index] === 0 && joinsBackground(index, from)) {
      isBackground[index] = 2; // queued
      stack[stackSize] = index;
      stackSize += 1;
    }
  };

  for (let x = 0; x < width; x += 1) {
    push(x, -1);
    push((height - 1) * width + x, -1);
  }
  for (let y = 1; y < height - 1; y += 1) {
    push(y * width, -1);
    push(y * width + width - 1, -1);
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
      push(index - 1, index);
    }
    if (x < width - 1) {
      push(index + 1, index);
    }
    if (index >= width) {
      push(index - width, index);
    }
    if (index < total - width) {
      push(index + width, index);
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

/**
 * The border flood fill cannot reach background seen through the object (a
 * handle loop). Finds those background-coloured pockets and marks the large
 * ones as background.
 */
function markEnclosedBackground(
  isBackground: Uint8Array,
  data: Buffer,
  width: number,
  height: number,
  channels: number,
  palette: readonly Rgb[],
  tolerance: number,
): void {
  const total = width * height;
  const minPixels = Math.max(1, Math.round(total * MIN_HOLE_FRACTION));
  const matches = (index: number): boolean =>
    paletteDistance(data, index * channels, palette) <= tolerance;

  const visited = new Uint8Array(total);
  const stack = new Int32Array(total);

  for (let start = 0; start < total; start += 1) {
    if (isBackground[start] === 1 || visited[start] === 1 || !matches(start)) {
      continue;
    }

    let size = 0;
    let stackSize = 0;
    visited[start] = 1;
    stack[stackSize] = start;
    stackSize += 1;
    const members: number[] = [];

    while (stackSize > 0) {
      stackSize -= 1;
      const index = stack[stackSize];
      if (index === undefined) {
        continue;
      }
      members.push(index);
      size += 1;

      const x = index % width;
      const neighbours = [
        x > 0 ? index - 1 : -1,
        x < width - 1 ? index + 1 : -1,
        index >= width ? index - width : -1,
        index < total - width ? index + width : -1,
      ];
      for (const neighbour of neighbours) {
        if (
          neighbour >= 0 &&
          visited[neighbour] === 0 &&
          isBackground[neighbour] !== 1 &&
          matches(neighbour)
        ) {
          visited[neighbour] = 1;
          stack[stackSize] = neighbour;
          stackSize += 1;
        }
      }
    }

    if (size >= minPixels) {
      for (const index of members) {
        isBackground[index] = 1;
      }
    }
  }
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

/** Other objects at least this fraction of the biggest one are kept too. */
const SECONDARY_OBJECT_FRACTION = 0.25;
/** Smaller pieces this close to the main object (a handle) are kept. */
const ATTACHED_PIECE_REACH = 0.03;
const REMOVE_BACKGROUND_MAX_SIDE = 2000;
const REMOVE_BACKGROUND_EDGE_BLUR = 0.8;

/**
 * Cuts a photographed object out of a uniform background (no AI model: border
 * flood fill) and returns a transparent PNG at (at most) the photo's own
 * resolution. Returns null when the photo has no uniform background to remove.
 */
export async function removeUniformBackground(
  image: Uint8Array,
): Promise<Buffer | null> {
  const { data, info } = await sharp(image)
    .rotate()
    .resize(REMOVE_BACKGROUND_MAX_SIDE, REMOVE_BACKGROUND_MAX_SIDE, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .flatten({ background: "#ffffff" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  if (width < 2 || height < 2 || channels !== 3) {
    return null;
  }

  const segmentation = segmentBackground(
    data,
    width,
    height,
    channels,
    LENIENT,
  );
  if (!segmentation) {
    return null;
  }

  keepMainObject(segmentation.isBackground, width, height);

  const alpha = Buffer.alloc(width * height);
  for (let index = 0; index < alpha.length; index += 1) {
    alpha[index] = segmentation.isBackground[index] === 1 ? 0 : 255;
  }
  const softAlpha = await sharp(alpha, { raw: { width, height, channels: 1 } })
    .blur(REMOVE_BACKGROUND_EDGE_BLUR)
    // Without this sharp expands the single channel to RGB.
    .toColourspace("b-w")
    .raw()
    .toBuffer();

  return sharp(data, { raw: { width, height, channels: 3 } })
    .joinChannel(softAlpha, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();
}

/**
 * Marks as background every separate object that is much smaller than the
 * biggest one (a spool of thread next to the bag), so only the main subject
 * stays opaque.
 */
function keepMainObject(
  isBackground: Uint8Array,
  width: number,
  height: number,
): void {
  const total = width * height;
  const label = new Int32Array(total); // 0 = unvisited/background
  const stack = new Int32Array(total);
  const sizes: number[] = [0];

  for (let start = 0; start < total; start += 1) {
    if (isBackground[start] === 1 || label[start] !== 0) {
      continue;
    }
    const id = sizes.length;
    let size = 0;
    let stackSize = 0;
    label[start] = id;
    stack[stackSize] = start;
    stackSize += 1;

    while (stackSize > 0) {
      stackSize -= 1;
      const index = stack[stackSize];
      if (index === undefined) {
        continue;
      }
      size += 1;
      const x = index % width;
      const neighbours = [
        x > 0 ? index - 1 : -1,
        x < width - 1 ? index + 1 : -1,
        index >= width ? index - width : -1,
        index < total - width ? index + width : -1,
      ];
      for (const neighbour of neighbours) {
        if (
          neighbour >= 0 &&
          isBackground[neighbour] !== 1 &&
          label[neighbour] === 0
        ) {
          label[neighbour] = id;
          stack[stackSize] = neighbour;
          stackSize += 1;
        }
      }
    }
    sizes.push(size);
  }

  const largest = Math.max(0, ...sizes);
  const largestId = sizes.indexOf(largest);
  const minimum = largest * SECONDARY_OBJECT_FRACTION;

  const mainMask = new Uint8Array(total);
  for (let index = 0; index < total; index += 1) {
    mainMask[index] = label[index] === largestId ? 1 : 0;
  }
  const reach = Math.round(Math.max(width, height) * ATTACHED_PIECE_REACH);
  const nearMain = dilate(mainMask, width, height, reach);

  const attached = new Set<number>();
  for (let index = 0; index < total; index += 1) {
    const id = label[index] ?? 0;
    if (id !== 0 && nearMain[index] === 1) {
      attached.add(id);
    }
  }

  for (let index = 0; index < total; index += 1) {
    const id = label[index] ?? 0;
    if (id !== 0 && (sizes[id] ?? 0) < minimum && !attached.has(id)) {
      isBackground[index] = 1;
    }
  }
}
