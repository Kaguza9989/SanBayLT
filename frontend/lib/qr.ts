/**
 * Pure TypeScript QR Code (ISO/IEC 18004) Byte-mode generator (Versions 1..6, ECC Level M).
 * Zero external network calls, 100% deterministic offline SVG rendering.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a: number, b: number) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], eccLen: number): number[] {
  const gen = rsGenerator(eccLen);
  const res = new Array(eccLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.shift();
    res.push(0);
    if (factor !== 0) {
      for (let i = 0; i < eccLen; i++) res[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return res;
}

// Version 1..6 ECC-M parameters: [totalDataCodewords, eccPerBlock, numBlocks, alignCenters]
const VERSIONS: Record<number, [number, number, number, number[]]> = {
  1: [16, 10, 1, []],
  2: [28, 16, 1, [6, 18]],
  3: [44, 26, 1, [6, 22]],
  4: [64, 18, 2, [6, 26]],
  5: [86, 24, 2, [6, 30]],
  6: [108, 16, 4, [6, 34]],
};

export function encodeQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  let ver = 1;
  while (ver <= 6 && bytes.length + 2 > VERSIONS[ver][0]) ver++;
  if (ver > 6) throw new Error("QR payload exceeds safe non-PII URL limit.");
  const [dataCap, eccPerBlock, blocks, align] = VERSIONS[ver];
  const size = ver * 4 + 17;

  // Build bit buffer: Mode 0100 (Byte), 8-bit length, payload, terminator, pad
  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  for (let i = 0; i < 4 && bits.length < dataCap * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    codewords.push(b);
  }
  const pads = [0xec, 0x11];
  let pi = 0;
  while (codewords.length < dataCap) codewords.push(pads[pi++ % 2]);

  // Split into equal blocks (all M versions 1..6 have equal-sized blocks!)
  const blockSize = dataCap / blocks;
  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  for (let i = 0; i < blocks; i++) {
    const slice = codewords.slice(i * blockSize, (i + 1) * blockSize);
    dataBlocks.push(slice);
    eccBlocks.push(rsRemainder(slice, eccPerBlock));
  }
  const stream: number[] = [];
  for (let i = 0; i < blockSize; i++)
    for (let b = 0; b < blocks; b++) stream.push(dataBlocks[b][i]);
  for (let i = 0; i < eccPerBlock; i++)
    for (let b = 0; b < blocks; b++) stream.push(eccBlocks[b][i]);

  // Matrix setup
  const mod = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const setFn = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mod[r][c] = dark;
      fn[r][c] = true;
    }
  };
  const finder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark =
          inside &&
          (dr === 0 ||
            dr === 6 ||
            dc === 0 ||
            dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFn(r0 + dr, c0 + dc, dark);
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }
  // Alignment patterns
  for (const r of align) {
    for (const c of align) {
      if (fn[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFn(r + dr, c + dc, dark);
        }
      }
    }
  }
  // Reserve format info + dark module
  for (let i = 0; i <= 8; i++) {
    if (!fn[8][i]) setFn(8, i, false);
    if (!fn[i][8]) setFn(i, 8, false);
  }
  for (let i = 0; i < 8; i++) {
    if (!fn[8][size - 1 - i]) setFn(8, size - 1 - i, false);
    if (!fn[size - 1 - i][8]) setFn(size - 1 - i, 8, false);
  }
  setFn(size - 8, 8, true);

  // Place data bits (zigzag) with Mask 0: (r + c) % 2 === 0
  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (fn[r][c]) continue;
        const byteIdx = bitIdx >> 3;
        const bit =
          byteIdx < stream.length
            ? (stream[byteIdx] >> (7 - (bitIdx & 7))) & 1
            : 0;
        bitIdx++;
        const masked = (r + c) % 2 === 0 ? bit ^ 1 : bit;
        mod[r][c] = masked === 1;
      }
    }
    upward = !upward;
  }

  // Write format info for ECC-M (00) + Mask 0 (000) -> 15-bit BCH(15,5) XOR 0x5412 = 0x5412
  // ECC M = 00, Mask 0 = 000 => data = 00000 => rem = 0 => 0 ^ 0x5412 = 0b101010000010010
  const fmt = 0x5412;
  const fmtBit = (i: number) => ((fmt >> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) mod[8][i] = fmtBit(14 - i);
  mod[8][7] = fmtBit(8);
  mod[8][8] = fmtBit(7);
  mod[7][8] = fmtBit(6);
  for (let i = 9; i < 15; i++) mod[14 - i][8] = fmtBit(14 - i);
  for (let i = 0; i < 8; i++) mod[8][size - 1 - i] = fmtBit(i);
  for (let i = 0; i < 7; i++) mod[size - 7 + i][8] = fmtBit(14 - i);

  return mod;
}
