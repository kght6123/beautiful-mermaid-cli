# beautiful-mermaid-cli

Mermaid diagram to SVG/PNG with embedded metadata - playground & CLI

## Playground

**[https://kght6123.github.io/beautiful-mermaid-cli/](https://kght6123.github.io/beautiful-mermaid-cli/)**

Mermaid コードをリアルタイムプレビューしながら SVG/PNG としてダウンロードできます。

## CLI

```bash
# SVG 出力
node bin/cli.mjs input.mmd -o output.svg

# PNG 出力
node bin/cli.mjs input.mmd -o output.png --theme tokyo-night

# stdin から読み込み
cat diagram.mmd | node bin/cli.mjs -o diagram.png

# テーマ一覧表示
node bin/cli.mjs --list-themes
```

### オプション

| オプション | 説明 | デフォルト |
|-----------|------|-----------|
| `-o, --output <file>` | 出力ファイルパス | `output.svg` or `output.png` |
| `-t, --theme <name>` | テーマ名 | `github-light` |
| `-f, --format <type>` | 出力形式 (`svg` or `png`) | `-o` 拡張子から自動判定 |
| `--list-themes` | 利用可能なテーマ一覧を表示 | - |

### 利用可能なテーマ

- `zinc-light`, `zinc-dark`
- `tokyo-night`, `tokyo-night-storm`, `tokyo-night-light`
- `catppuccin-mocha`, `catppuccin-latte`
- `nord`, `nord-light`
- `dracula`
- `github-light`, `github-dark`
- `solarized-light`, `solarized-dark`
- `one-dark`

## メタデータ埋め込み

出力画像には Mermaid ソースコードが埋め込まれます:

- **SVG**: `<metadata>` 要素として埋め込み
- **PNG**: tEXt チャンクとして埋め込み (`mermaid-source` キー)

### 確認方法

```bash
# SVG のメタデータ確認
python3 -c "d=open('output.svg').read(); s=d.find('<metadata>'); e=d.find('</metadata>'); print(d[s:e+11])"

# PNG のメタデータ確認 (Exiftool が必要)
exiftool output.png | grep -i mermaid
```

## セットアップ

```bash
# CLI の依存関係インストール
npm install

# Playground の開発サーバー起動
cd playground && npm install && npm run dev
```

## 技術スタック

- **CLI**: Node.js ESM, [beautiful-mermaid](https://www.npmjs.com/package/beautiful-mermaid), [commander](https://github.com/tj/commander.js), [sharp](https://sharp.pixelplumbing.com/)
- **Playground**: Vite, React 19, TypeScript, Tailwind CSS
- **Deploy**: GitHub Actions → GitHub Pages

## License

MIT
