// Część modeli zwraca całe pismo jako cytat Markdown, czasem z wprowadzeniem tłumacza.
export function answerProse(text: string): string {
  return text.replace(/^\s*Here(?: is|'s) the (?:English )?translation(?: of the (?:provided )?text)?:\s*(?=\S)/i, '')
    .split('\n').map(line => line.trim().replace(/^(?:>\s*)+/u, '')
      .replace(/\*\*(.+?)\*\*/g, '$1')).join('\n').trim();
}
