/* ============================================================================
 *  Minimal, zero-dependency ISO/IEC 18004 QR Code encoder (Byte mode, Level L,
 *  Versions 1–5, up to 106 UTF-8 bytes) with full 8-mask penalty evaluation.
 * ==========================================================================*/

interface VersionSpec {
  version: number;
  dataBytes: number;
  ecBytes: number;
  align: number[];
}

const VERSIONS_L: VersionSpec[] = [
  { version: 1, dataBytes: 19, ecBytes: 7, align: [] },
  { version: 2, dataBytes: 34, ecBytes: 10, align: [6, 18] },
  { version: 3, dataBytes: 55, ecBytes: 15, align: [6, 22] },
  { version: 4, dataBytes: 80, ecBytes: 20, align: [6, 26] },
  { version: 5, dataBytes: 108, ecBytes: 26, align: [6, 30] },
];

function gfMul(a: number, b: number): number {
  let res = 0;
  let x = a;
  let y = b;
  while (y > 0) {
    if (y & 1) res ^= x;
    y >>= 1;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  return res;
}

function rsDivisor(degree: number): Uint8Array {
  const poly = new Uint8Array(degree);
  poly[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      poly[j] = gfMul(poly[j], root);
      if (j + 1 < degree) poly[j] ^= poly[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return poly;
}

function rsRemainder(data: Uint8Array, degree: number): Uint8Array {
  const div = rsDivisor(degree);
  const rem = new Uint8Array(degree);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.copyWithin(0, 1);
    rem[degree - 1] = 0;
    for (let i = 0; i < degree; i++) {
      rem[i] ^= gfMul(div[i], factor);
    }
  }
  return rem;
}

function buildCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte mode indicator (0100) + 8-bit character count (Versions 1–9).
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const capacityBits = spec.dataBytes * 8;
  const term = Math.min(4, capacityBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.dataBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
    data[i] = byte;
  }
  const pads = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < spec.dataBytes; i++, p++) {
    data[i] = pads[p & 1];
  }

  const ec = rsRemainder(data, spec.ecBytes);
  const out = new Uint8Array(spec.dataBytes + spec.ecBytes);
  out.set(data, 0);
  out.set(ec, spec.dataBytes);
  return out;
}

function maskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function drawFormatBits(modules: boolean[][], isFunc: boolean[][], mask: number) {
  const size = modules.length;
  // EC Level L = 01
  const data = (0b01 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i: number) => ((bits >>> i) & 1) !== 0;

  const setF = (r: number, c: number, dark: boolean) => {
    modules[r][c] = dark;
    isFunc[r][c] = true;
  };

  for (let i = 0; i <= 5; i++) setF(i, 8, bit(i));
  setF(7, 8, bit(6));
  setF(8, 8, bit(7));
  setF(8, 7, bit(8));
  for (let i = 9; i < 15; i++) setF(8, 14 - i, bit(i));

  for (let i = 0; i < 8; i++) setF(8, size - 1 - i, bit(i));
  for (let i = 8; i < 15; i++) setF(size - 15 + i, 8, bit(i));
  setF(size - 8, 8, true);
}

function penaltyScore(m: boolean[][]): number {
  const n = m.length;
  let score = 0;

  // Rule 1: runs of 5+ same-color modules in rows and columns.
  for (let i = 0; i < n; i++) {
    let runR = 1;
    let runC = 1;
    for (let j = 1; j < n; j++) {
      if (m[i][j] === m[i][j - 1]) {
        runR++;
        if (runR === 5) score += 3;
        else if (runR > 5) score += 1;
      } else runR = 1;

      if (m[j][i] === m[j - 1][i]) {
        runC++;
        if (runC === 5) score += 3;
        else if (runC > 5) score += 1;
      } else runC = 1;
    }
  }

  // Rule 2: 2×2 blocks.
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = m[r][c];
      if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
    }
  }

  // Rule 3: finder-like 1:1:3:1:1 + 4 white quiet modules.
  const hasFinderLike = (line: boolean[]) => {
    let hits = 0;
    for (let i = 0; i <= line.length - 11; i++) {
      const p1 =
        line[i] &&
        !line[i + 1] &&
        line[i + 2] &&
        line[i + 3] &&
        line[i + 4] &&
        !line[i + 5] &&
        line[i + 6] &&
        !line[i + 7] &&
        !line[i + 8] &&
        !line[i + 9] &&
        !line[i + 10];
      const p2 =
        !line[i] &&
        !line[i + 1] &&
        !line[i + 2] &&
        !line[i + 3] &&
        line[i + 4] &&
        !line[i + 5] &&
        line[i + 6] &&
        line[i + 7] &&
        line[i + 8] &&
        !line[i + 9] &&
        line[i + 10];
      if (p1 || p2) hits++;
    }
    return hits * 40;
  };
  for (let i = 0; i < n; i++) {
    score += hasFinderLike(m[i]);
    score += hasFinderLike(m.map((row) => row[i]));
  }

  // Rule 4: dark/light balance.
  let dark = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) dark++;
  const total = n * n;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  if (k > 0) score += k * 10;

  return score;
}

export function encodeQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const spec = VERSIONS_L.find((v) => bytes.length <= v.dataBytes - 2);
  if (!spec) throw new Error(`QR text too long (${bytes.length} bytes)`);

  const size = spec.version * 4 + 17;
  const base: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const isFunc: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      base[r][c] = dark;
      isFunc[r][c] = true;
    }
  };

  // Finder patterns + 1-cell white separators.
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const in7 = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(top + dr, left + dc, in7 && (border || core));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns.
  for (let i = 8; i < size - 8; i++) {
    if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
    if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns (skipping the 3 finder corners).
  for (const r of spec.align) {
    for (const c of spec.align) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFunc(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Reserve format info cells.
  drawFormatBits(base, isFunc, 0);

  // Zig-zag codeword placement.
  const codewords = buildCodewords(bytes, spec);
  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (!isFunc[r][c]) {
          const dark =
            bitIdx < codewords.length * 8 ? ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0 : false;
          base[r][c] = dark;
          bitIdx++;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate all 8 masks and pick the lowest penalty.
  let bestMatrix = base;
  let bestPenalty = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((row, r) => row.map((val, c) => (isFunc[r][c] ? val : val !== maskBit(mask, r, c))));
    const funcCopy = isFunc.map((row) => [...row]);
    drawFormatBits(candidate, funcCopy, mask);
    const pen = penaltyScore(candidate);
    if (pen < bestPenalty) {
      bestPenalty = pen;
      bestMatrix = candidate;
    }
  }

  return bestMatrix;
}
