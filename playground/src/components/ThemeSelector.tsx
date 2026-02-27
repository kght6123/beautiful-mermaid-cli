interface ThemeSelectorProps {
  themes: string[];
  selected: string;
  onChange: (theme: string) => void;
}

export function ThemeSelector({ themes, selected, onChange }: ThemeSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="theme-select" className="text-sm font-medium text-gray-600 whitespace-nowrap">
        テーマ:
      </label>
      <select
        id="theme-select"
        value={selected}
        onChange={e => onChange(e.target.value)}
        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
      >
        {themes.map(theme => (
          <option key={theme} value={theme}>
            {theme}
          </option>
        ))}
      </select>
    </div>
  );
}
