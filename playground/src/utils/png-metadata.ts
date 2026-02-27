/**
 * ブラウザ側 PNG tEXt チャンク追加ユーティリティ
 */

// CRC32 テーブルを事前計算
const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUint32BE(value: number): Uint8Array {
  const buf = new Uint8Array(4);
  buf[0] = (value >>> 24) & 0xff;
  buf[1] = (value >>> 16) & 0xff;
  buf[2] = (value >>> 8) & 0xff;
  buf[3] = value & 0xff;
  return buf;
}

function concat(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    result.set(a, offset);
    offset += a.length;
  }
  return result;
}

/**
 * PNG バッファに tEXt チャンクを追加する
 * @param pngBuffer - 元の PNG ArrayBuffer
 * @param keyword - メタデータのキーワード (ASCII)
 * @param text - メタデータのテキスト
 * @returns tEXt チャンクが追加された Uint8Array
 */
export function addTextChunkToPng(pngBuffer: ArrayBuffer, keyword: string, text: string): Uint8Array {
  const encoder = new TextEncoder();
  const keywordBytes = encoder.encode(keyword);
  const textBytes = encoder.encode(text);
  const typeBytes = encoder.encode('tEXt');

  // data = keyword + null separator + text
  const data = concat(keywordBytes, new Uint8Array([0]), textBytes);

  // CRC32 = crc32(type + data)
  const crcInput = concat(typeBytes, data);
  const crcValue = crc32(crcInput);

  // チャンク構築: length(4) + type(4) + data + crc(4)
  const chunk = concat(
    writeUint32BE(data.length),
    typeBytes,
    data,
    writeUint32BE(crcValue)
  );

  const src = new Uint8Array(pngBuffer);
  // IEND チャンクは最後の 12 バイト
  const iendOffset = src.length - 12;

  return concat(src.slice(0, iendOffset), chunk, src.slice(iendOffset));
}
