import { useEffect, useRef } from 'react';

interface MermaidEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MermaidEditor({ value, onChange }: MermaidEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // テキストエリアの高さを内容に合わせて自動調整
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.max(el.scrollHeight, 200)}px`;
    }
  }, [value]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-b border-gray-200 rounded-t-lg">
        <span className="text-sm font-medium text-gray-600">Mermaid ソース</span>
        <span className="text-xs text-gray-400">.mmd</span>
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => onChange(e.target.value)}
        spellCheck={false}
        className="flex-1 w-full p-4 font-mono text-sm bg-gray-50 border border-gray-200 rounded-b-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
        style={{ minHeight: '300px' }}
        placeholder="Mermaid コードを入力してください..."
      />
    </div>
  );
}
