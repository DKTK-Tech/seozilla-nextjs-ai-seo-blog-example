import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true
})

export function renderMarkdownToHtml(markdown: string): string {
  if (!markdown) return ''

  try {
    let processedMarkdown = markdown;

    // MDX YouTube component
    processedMarkdown = processedMarkdown.replace(
      /<YouTube\s+videoId=["']([^"']+)["'][^>]*(?:title=["']([^"']+)["'][^>]*)?\/>/gi,
      (match, videoId, title) => {
        if (videoId.startsWith('SUGGESTION:')) {
          const searchTerms = videoId.replace('SUGGESTION:', '').replace(/-/g, ' ');
          return `<div class="suggestion-box p-4 border border-gray-300 rounded-lg my-6 bg-gray-50">
            <p class="mb-2">Search for: "${searchTerms}"</p>
            <a href="https://youtube.com/results?search_query=${encodeURIComponent(searchTerms)}"
               target="_blank" rel="noopener noreferrer"
               class="text-blue-600 hover:underline">
              Find on YouTube →
            </a>
          </div>`;
        }
        return `<div class="video-container my-6 relative w-full" style="padding-bottom: 56.25%;">
          <iframe class="absolute top-0 left-0 w-full h-full"
            src="https://www.youtube.com/embed/${videoId}"
            title="${title || 'Video'}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
          </iframe>
        </div>`;
      }
    );

    // MDX DataTable component (handles multi-line)
    processedMarkdown = processedMarkdown.replace(
      /<DataTable[\s\S]*?\/>/gi,
      (match) => {
        try {
          const headersMatch = match.match(/headers=\{(\[[^\]]+\])\}/);
          const rowsMatch = match.match(/rows=\{(\[[\s\S]*?\]\s*)\}/);
          const captionMatch = match.match(/caption=["']([^"']+)["']/);

          if (!headersMatch || !rowsMatch) return match;

          const headers = JSON.parse(headersMatch[1].replace(/'/g, '"'));
          const rows = JSON.parse(rowsMatch[1].replace(/'/g, '"').replace(/\s+/g, ' '));
          const caption = captionMatch ? captionMatch[1] : null;

          let tableHtml = '<div class="overflow-x-auto my-6"><table class="min-w-full border-collapse">\n';
          if (caption) tableHtml += `<caption class="text-sm text-gray-600 mb-2">${caption}</caption>\n`;

          tableHtml += '<thead>\n<tr>\n';
          headers.forEach((header: string) => {
            tableHtml += `<th class="border border-gray-300 px-4 py-2 text-left font-semibold bg-gray-50">${header}</th>\n`;
          });
          tableHtml += '</tr>\n</thead>\n<tbody>\n';

          rows.forEach((row: string[]) => {
            tableHtml += '<tr class="hover:bg-gray-50">\n';
            row.forEach((cell: string) => {
              tableHtml += `<td class="border border-gray-300 px-4 py-2">${cell}</td>\n`;
            });
            tableHtml += '</tr>\n';
          });

          tableHtml += '</tbody>\n</table></div>';
          return tableHtml;
        } catch (e) {
          console.error('Failed to parse DataTable:', e);
          return match;
        }
      }
    );

    // MDX Blockquote component
    processedMarkdown = processedMarkdown.replace(
      /<Blockquote\s+author=["']([^"']+)["'][^>]*(?:source=["']([^"']+)["'][^>]*)?>([^<]+)<\/Blockquote>/gi,
      (match, author, source, content) => {
        const citation = source ? `${author}, ${source}` : author;
        return `<blockquote class="border-l-4 border-gray-400 pl-6 my-8">
          <p class="italic text-lg mb-4">${content.trim()}</p>
          <cite class="text-sm text-gray-600">— ${citation}</cite>
        </blockquote>`;
      }
    );

    // Legacy: YouTube {{video:youtube:ID}}
    processedMarkdown = processedMarkdown.replace(
      /\{\{video:youtube:([^}]+)\}\}/g,
      '\n\n<div class="video-container my-6 relative w-full" style="padding-bottom: 56.25%;"><iframe class="absolute top-0 left-0 w-full h-full" src="https://www.youtube.com/embed/$1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>\n\n'
    );

    // Legacy: iframes
    processedMarkdown = processedMarkdown.replace(
      /\{\{iframe:([^:]+):title=([^}]*)\}\}/g,
      '<iframe src="$1" title="$2" class="w-full h-96 my-6" frameborder="0"></iframe>'
    );

    // Legacy: base64 tables
    processedMarkdown = processedMarkdown.replace(/\{\{table:([A-Za-z0-9+/=]+)\}\}/g, (match, base64Data) => {
      try {
        const jsonData = typeof Buffer !== 'undefined'
          ? Buffer.from(base64Data, 'base64').toString('utf-8')
          : atob(base64Data);
        const tableData = JSON.parse(jsonData);
        let tableHtml = '<div class="overflow-x-auto my-6"><table class="min-w-full border-collapse">\n';

        if (tableData.headers?.length > 0) {
          tableHtml += '<thead>\n<tr>\n';
          tableData.headers.forEach((header: string) => {
            tableHtml += `<th class="border border-gray-300 px-4 py-2 text-left font-semibold bg-gray-50">${header}</th>\n`;
          });
          tableHtml += '</tr>\n</thead>\n';
        }

        if (tableData.rows?.length > 0) {
          tableHtml += '<tbody>\n';
          tableData.rows.forEach((row: string[]) => {
            tableHtml += '<tr class="hover:bg-gray-50">\n';
            row.forEach((cell: string) => {
              tableHtml += `<td class="border border-gray-300 px-4 py-2">${cell}</td>\n`;
            });
            tableHtml += '</tr>\n';
          });
          tableHtml += '</tbody>\n';
        }

        tableHtml += '</table></div>';
        return tableHtml;
      } catch (e) {
        console.error('Failed to parse table:', e);
        return match;
      }
    });

    // Legacy: blockquotes with citations
    processedMarkdown = processedMarkdown.replace(
      /\{\{blockquote:([^:]+):cite=([^}]+)\}\}/g,
      (match, quote, cite) => {
        const unescapedQuote = quote.replace(/\\:/g, ':').replace(/\\}/g, '}');
        const unescapedCite = cite.replace(/\\:/g, ':').replace(/\\}/g, '}');
        return `<blockquote class="border-l-4 border-gray-400 pl-4 my-4"><p class="italic mb-2">${unescapedQuote}</p><cite class="text-sm text-gray-500">— ${unescapedCite}</cite></blockquote>`;
      }
    );

    // Strip schema markers
    processedMarkdown = processedMarkdown.replace(/\{\{schema:[\s\S]*?\}\}/g, '');

    let html = md.render(processedMarkdown)

    html = html
      .replace(/<h1>/g, '<h1 class="text-3xl font-bold mt-8 mb-4">')
      .replace(/<h2>/g, '<h2 class="text-2xl font-bold mt-8 mb-4">')
      .replace(/<h3>/g, '<h3 class="text-xl font-semibold mt-6 mb-3">')
      .replace(/<h4>/g, '<h4 class="text-lg font-medium mt-4 mb-2">')
      .replace(/<h5>/g, '<h5 class="text-base font-medium mt-4 mb-2">')
      .replace(/<h6>/g, '<h6 class="text-sm font-medium mt-4 mb-2">')
      .replace(/<p>/g, '<p class="mb-4 leading-relaxed">')
      .replace(/<ul>/g, '<ul class="list-disc list-inside ml-4 mb-4 space-y-2">')
      .replace(/<ol>/g, '<ol class="list-decimal list-inside ml-4 mb-4 space-y-2">')
      .replace(/<li>/g, '<li class="mb-1">')
      .replace(/<a /g, '<a class="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer" ')
      .replace(/<pre>/g, '<pre class="bg-gray-100 p-4 rounded-lg overflow-x-auto mb-4">')
      .replace(/<code>/g, '<code class="text-sm font-mono">')
      .replace(/<blockquote>/g, '<blockquote class="border-l-4 border-gray-400 pl-4 my-4 italic">')
      .replace(/<hr>/g, '<hr class="my-8 border-gray-200">')
      .replace(/<strong>/g, '<strong class="font-semibold">')
      .replace(/<em>/g, '<em class="italic">')

    // Clean up p tags wrapping li content
    html = html.replace(
      /<li class="mb-1">(\s*)<p class="mb-4 leading-relaxed">([\s\S]*?)<\/p>(\s*)<\/li>/gi,
      '<li class="mb-1">$1$2$3</li>'
    )

    return html
  } catch (error) {
    console.error('Markdown rendering error:', error)
    return `<p>${markdown.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`
  }
}
