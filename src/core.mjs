/**
 * SVGレンダリング + メタデータ埋め込みコアロジック
 */
import { renderMermaidSVG, THEMES } from 'beautiful-mermaid';
import sharp from 'sharp';
import { addTextChunkToPng } from './png-metadata.mjs';

/**
 * SVG に Mermaid ソースを <metadata> として埋め込む
 * @param {string} svg - SVG 文字列
 * @param {string} mermaidSource - 埋め込む Mermaid ソースコード
 * @returns {string} - メタデータ付き SVG
 */
export function embedMetadataInSVG(svg, mermaidSource) {
  const escaped = mermaidSource.replace(/]]>/g, ']]]]><![CDATA[>');
  const metaXml = `<metadata><mermaid-source><![CDATA[${escaped}]]></mermaid-source></metadata>`;
  return svg.replace(/(<svg[^>]*>)/, `$1${metaXml}`);
}

/**
 * Mermaid ソースを SVG にレンダリング（メタデータ付き）
 * @param {string} mermaidSource - Mermaid ソースコード
 * @param {string} theme - テーマ名 (例: 'github', 'tokyo-night')
 * @returns {string} - メタデータ付き SVG 文字列
 */
export function renderToSVG(mermaidSource, theme = 'github-light') {
  const colors = THEMES[theme] ?? THEMES['github-light'];
  const svg = renderMermaidSVG(mermaidSource, colors);
  return embedMetadataInSVG(svg, mermaidSource);
}

/**
 * Mermaid ソースを PNG にレンダリング（メタデータ付き）
 * @param {string} mermaidSource - Mermaid ソースコード
 * @param {string} theme - テーマ名 (例: 'github', 'tokyo-night')
 * @returns {Promise<Buffer>} - tEXt チャンク付き PNG バッファ
 */
export async function renderToPNG(mermaidSource, theme = 'github-light') {
  const svgWithMeta = renderToSVG(mermaidSource, theme);
  const pngBuffer = await sharp(Buffer.from(svgWithMeta)).png().toBuffer();
  return addTextChunkToPng(pngBuffer, 'mermaid-source', mermaidSource);
}

/**
 * 利用可能なテーマ一覧を返す
 * @returns {string[]}
 */
export function getAvailableThemes() {
  return Object.keys(THEMES);
}
