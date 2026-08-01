import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'markdown',
  standalone: true,
  pure: true
})
export class MarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    const lines = value.replace(/\r\n?/g, '\n').split('\n');
    const blocks: string[] = [];
    let index = 0;

    while (index < lines.length) {
      const line = lines[index];

      if (!line.trim()) {
        index++;
        continue;
      }

      if (/^\s*```/.test(line)) {
        const codeLines: string[] = [];
        index++;

        while (index < lines.length && !/^\s*```/.test(lines[index])) {
          codeLines.push(lines[index]);
          index++;
        }

        if (index < lines.length) {
          index++;
        }

        blocks.push(`<pre><code>${this.escapeHtml(codeLines.join('\n'))}</code></pre>`);
        continue;
      }

      const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (heading) {
        const level = heading[1].length;
        blocks.push(`<h${level}>${this.renderInline(heading[2])}</h${level}>`);
        index++;
        continue;
      }

      if (index + 1 < lines.length && this.isTableDivider(lines[index + 1]) && line.includes('|')) {
        const header = this.splitTableRow(line);
        const rows: string[][] = [];
        index += 2;

        while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
          rows.push(this.splitTableRow(lines[index]));
          index++;
        }

        blocks.push(this.renderTable(header, rows));
        continue;
      }

      if (/^\s*[-*+]\s+/.test(line)) {
        const items: string[] = [];
        while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
          items.push(lines[index].replace(/^\s*[-*+]\s+/, ''));
          index++;
        }
        blocks.push(`<ul>${items.map(item => `<li>${this.renderInline(item)}</li>`).join('')}</ul>`);
        continue;
      }

      if (/^\s*\d+[.)]\s+/.test(line)) {
        const items: string[] = [];
        while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
          items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ''));
          index++;
        }
        blocks.push(`<ol>${items.map(item => `<li>${this.renderInline(item)}</li>`).join('')}</ol>`);
        continue;
      }

      const paragraph: string[] = [line];
      index++;
      while (index < lines.length && lines[index].trim() && !this.isBlockStart(lines, index)) {
        paragraph.push(lines[index]);
        index++;
      }

      blocks.push(`<p>${this.renderInline(paragraph.join('\n')).replace(/\n/g, '<br>')}</p>`);
    }

    return blocks.join('');
  }

  private isBlockStart(lines: string[], index: number): boolean {
    const line = lines[index];
    return /^\s*```/.test(line)
      || /^\s{0,3}#{1,6}\s+/.test(line)
      || /^\s*[-*+]\s+/.test(line)
      || /^\s*\d+[.)]\s+/.test(line)
      || (index + 1 < lines.length && line.includes('|') && this.isTableDivider(lines[index + 1]));
  }

  private isTableDivider(line: string): boolean {
    return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  }

  private splitTableRow(line: string): string[] {
    const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
    return trimmed.split('|').map(cell => cell.trim());
  }

  private renderTable(header: string[], rows: string[][]): string {
    const renderCells = (cells: string[], tag: 'th' | 'td') => cells
      .map(cell => `<${tag}>${this.renderInline(cell)}</${tag}>`)
      .join('');

    return `<div class="markdown-table-wrap"><table><thead><tr>${renderCells(header, 'th')}</tr></thead>`
      + `<tbody>${rows.map(row => `<tr>${renderCells(row, 'td')}</tr>`).join('')}</tbody></table></div>`;
  }

  private renderInline(value: string): string {
    let text = this.escapeHtml(value);
    const protectedTokens: string[] = [];
    const protect = (html: string): string => {
      const token = `\u0000${protectedTokens.length}\u0000`;
      protectedTokens.push(html);
      return token;
    };

    text = text.replace(/`([^`\n]+)`/g, (_, code: string) => protect(`<code>${code}</code>`));
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label: string, url: string) =>
      protect(`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`));
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
    text = text.replace(/~~(.+?)~~/g, '<del>$1</del>');
    text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    text = text.replace(/_([^_\n]+)_/g, '<em>$1</em>');

    return text.replace(/\u0000(\d+)\u0000/g, (_, tokenIndex: string) => protectedTokens[Number(tokenIndex)]);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
