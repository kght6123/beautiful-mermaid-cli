#!/usr/bin/env node
/**
 * beautiful-mermaid-cli - CLI エントリーポイント
 * Mermaid 図を SVG/PNG に変換し、メタデータを埋め込む
 */
import { program } from 'commander';
import { readFileSync, writeFileSync } from 'node:fs';
import { renderToSVG, renderToPNG, getAvailableThemes } from '../src/core.mjs';

/**
 * stdin からの入力を読み込む
 * @returns {Promise<string>}
 */
function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

program
  .name('beautiful-mermaid-cli')
  .description('Convert Mermaid diagrams to SVG/PNG images with embedded metadata')
  .version('1.0.0')
  .argument('[input]', 'Input .mmd file (omit to read from stdin)')
  .option('-o, --output <file>', 'Output file path (.svg or .png)')
  .option('-t, --theme <name>', 'Theme name (see --list-themes)', 'github-light')
  .option('-f, --format <type>', 'Output format: svg or png (auto-detected from -o extension)')
  .option('--list-themes', 'List available themes and exit')
  .action(async (input, options) => {
    // テーマ一覧表示
    if (options.listThemes) {
      console.log('Available themes:');
      getAvailableThemes().forEach(t => console.log(`  ${t}`));
      process.exit(0);
    }

    // 入力ソースを取得
    let source;
    try {
      source = input ? readFileSync(input, 'utf8') : await readStdin();
    } catch (err) {
      console.error(`Error reading input: ${err.message}`);
      process.exit(1);
    }

    if (!source.trim()) {
      console.error('Error: Empty input. Provide a .mmd file or pipe Mermaid source via stdin.');
      process.exit(1);
    }

    // 出力フォーマットを決定 (output拡張子 > formatオプション > デフォルト svg)
    const ext = options.output?.split('.').pop()?.toLowerCase()
      ?? options.format?.toLowerCase()
      ?? 'svg';

    const outputPath = options.output ?? (ext === 'png' ? 'output.png' : 'output.svg');

    try {
      if (ext === 'png') {
        const buf = await renderToPNG(source, options.theme);
        writeFileSync(outputPath, buf);
        console.error(`PNG written to: ${outputPath}`);
      } else {
        const svg = renderToSVG(source, options.theme);
        writeFileSync(outputPath, svg, 'utf8');
        console.error(`SVG written to: ${outputPath}`);
      }
    } catch (err) {
      console.error(`Error rendering diagram: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
