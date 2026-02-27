interface DiagramPreviewProps {
  svg: string;
  error: string | null;
}

export function DiagramPreview({ svg, error }: DiagramPreviewProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-b border-gray-200 rounded-t-lg">
        <span className="text-sm font-medium text-gray-600">プレビュー</span>
        {error && <span className="text-xs text-red-500">エラーあり</span>}
      </div>
      <div className="flex-1 flex items-start justify-center p-4 bg-white border border-gray-200 rounded-b-lg overflow-auto min-h-[300px]">
        {error ? (
          <div className="w-full p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm font-mono whitespace-pre-wrap">
            {error}
          </div>
        ) : svg ? (
          <div
            className="max-w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <p className="text-gray-400 text-sm">Mermaid コードを入力するとプレビューが表示されます</p>
        )}
      </div>
    </div>
  );
}
