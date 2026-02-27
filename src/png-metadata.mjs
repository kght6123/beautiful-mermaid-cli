/**
 * PNG tEXt チャンク追加ユーティリティ
 * CRC32 を node:crypto で計算し、IEND チャンクの直前に tEXt チャンクを挿入する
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

/**
 * CRC32 を計算する
 * @param {Buffer} buf
 * @returns {number}
 */
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * PNG バッファに tEXt チャンクを追加する
 * IEND チャンクの直前に挿入する
 * @param {Buffer} pngBuffer - 元の PNG バッファ
 * @param {string} keyword - メタデータのキーワード (ASCII)
 * @param {string} text - メタデータのテキスト (UTF-8)
 * @returns {Buffer} - tEXt チャンクが追加された PNG バッファ
 */
export function addTextChunkToPng(pngBuffer, keyword, text) {
  const keywordBytes = Buffer.from(keyword, 'ascii');
  const textBytes = Buffer.from(text, 'utf8');
  // keyword + null separator + text
  const data = Buffer.concat([keywordBytes, Buffer.from([0]), textBytes]);
  const typeBytes = Buffer.from('tEXt', 'ascii');

  // CRC32 計算 (type + data)
  const crcValue = crc32(Buffer.concat([typeBytes, data]));
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crcValue, 0);

  // length フィールド
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(data.length, 0);

  // チャンク: length(4) + type(4) + data + crc(4)
  const chunk = Buffer.concat([lengthBuffer, typeBytes, data, crcBuffer]);

  // IEND チャンクは PNG の最後の 12 バイト (4+4+0+4)
  const iendOffset = pngBuffer.length - 12;

  return Buffer.concat([
    pngBuffer.slice(0, iendOffset),
    chunk,
    pngBuffer.slice(iendOffset)
  ]);
}
