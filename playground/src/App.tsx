import { useState, useEffect, useCallback } from 'react';
import { renderMermaidSVG, THEMES } from 'beautiful-mermaid';
import { MermaidEditor } from './components/MermaidEditor';
import { DiagramPreview } from './components/DiagramPreview';
import { ThemeSelector } from './components/ThemeSelector';
import { DownloadButtons } from './components/DownloadButtons';

const DEFAULT_MERMAID = `graph TD
    A[開始] --> B{条件分岐}
    B -->|Yes| C[処理 A]
    B -->|No| D[処理 B]
    C --> E[終了]
    D --> E`;

const AVAILABLE_THEMES = Object.keys(THEMES) as (keyof typeof THEMES)[];

function embedMetadata(svg: string, source: string): string {
  const escaped = source.replace(/]]>/g, ']]]]><![CDATA[>');
  const meta = `<metadata><mermaid-source><![CDATA[${escaped}]]></mermaid-source></metadata>`;
  return svg.replace(/(<svg[^>]*>)/, `$1${meta}`);
}

export default function App() {
  const [mermaidSource, setMermaidSource] = useState(DEFAULT_MERMAID);
  const [selectedTheme, setSelectedTheme] = useState<string>('github-light');
  const [svgOutput, setSvgOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const render = useCallback((source: string, theme: string) => {
    if (!source.trim()) {
      setSvgOutput('');
      setError(null);
      return;
    }
    try {
      const colors = THEMES[theme as keyof typeof THEMES] ?? THEMES['github-light'];
      const svg = renderMermaidSVG(source, colors);
      setSvgOutput(svg);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSvgOutput('');
    }
  }, []);

  // デバウンス処理でリアルタイムレンダリング
  useEffect(() => {
    const timer = setTimeout(() => {
      render(mermaidSource, selectedTheme);
    }, 300);
    return () => clearTimeout(timer);
  }, [mermaidSource, selectedTheme, render]);

  const svgWithMeta = svgOutput ? embedMetadata(svgOutput, mermaidSource) : '';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Beautiful Mermaid</h1>
            <p className="text-xs text-gray-500">Mermaid 図を SVG/PNG として高品質出力</p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <ThemeSelector
              themes={AVAILABLE_THEMES}
              selected={selectedTheme}
              onChange={setSelectedTheme}
            />
            <DownloadButtons
              svg={svgWithMeta}
              mermaidSource={mermaidSource}
              theme={selectedTheme}
              disabled={!!error || !svgOutput}
            />
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MermaidEditor value={mermaidSource} onChange={setMermaidSource} />
          <DiagramPreview svg={svgOutput} error={error} />
        </div>
      </main>

      {/* フッター */}
      <footer className="border-t border-gray-200 bg-white py-3">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-gray-400">
          Powered by{' '}
          <a
            href="https://github.com/kght6123/beautiful-mermaid-cli"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            beautiful-mermaid-cli
          </a>
          {' '}·{' '}
          <a
            href="https://www.npmjs.com/package/beautiful-mermaid"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            beautiful-mermaid
          </a>
        </div>
      </footer>
    </div>
  );
}
