import { addTextChunkToPng } from '../utils/png-metadata';

interface DownloadButtonsProps {
  svg: string;
  mermaidSource: string;
  theme: string;
  disabled?: boolean;
}

/**
 * SVGにメタデータを埋め込む
 */
function embedMetadataInSVG(svg: string, mermaidSource: string): string {
  const escaped = mermaidSource.replace(/]]>/g, ']]]]><![CDATA[>');
  const metaXml = `<metadata><mermaid-source><![CDATA[${escaped}]]></mermaid-source></metadata>`;
  return svg.replace(/(<svg[^>]*>)/, `$1${metaXml}`);
}

/**
 * SVGをダウンロードする
 */
function downloadSVG(svg: string, mermaidSource: string) {
  const svgWithMeta = embedMetadataInSVG(svg, mermaidSource);
  const blob = new Blob([svgWithMeta], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'diagram.svg';
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * SVG を Canvas 経由で PNG に変換し、tEXt チャンクを付与してダウンロードする
 */
async function downloadPNG(svg: string, mermaidSource: string) {
  const svgWithMeta = embedMetadataInSVG(svg, mermaidSource);
  const blob = new Blob([svgWithMeta], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(blob);

  return new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(svgUrl);

      canvas.toBlob(async (pngBlob) => {
        if (!pngBlob) {
          reject(new Error('Failed to convert to PNG'));
          return;
        }
        const arrayBuffer = await pngBlob.arrayBuffer();
        const withMeta = addTextChunkToPng(arrayBuffer, 'mermaid-source', mermaidSource);
        const finalBlob = new Blob([withMeta.buffer as ArrayBuffer], { type: 'image/png' });
        const url = URL.createObjectURL(finalBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'diagram.png';
        a.click();
        URL.revokeObjectURL(url);
        resolve();
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      reject(new Error('Failed to load SVG as image'));
    };
    img.src = svgUrl;
  });
}

export function DownloadButtons({ svg, mermaidSource, disabled = false }: DownloadButtonsProps) {
  const handleSVG = () => {
    if (!svg) return;
    downloadSVG(svg, mermaidSource);
  };

  const handlePNG = async () => {
    if (!svg) return;
    try {
      await downloadPNG(svg, mermaidSource);
    } catch (err) {
      console.error('PNG download failed:', err);
      alert('PNG の変換に失敗しました。');
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleSVG}
        disabled={disabled || !svg}
        className="px-4 py-1.5 text-sm font-medium bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        SVG ダウンロード
      </button>
      <button
        onClick={handlePNG}
        disabled={disabled || !svg}
        className="px-4 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        PNG ダウンロード
      </button>
    </div>
  );
}
