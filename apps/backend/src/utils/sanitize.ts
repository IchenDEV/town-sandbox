const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#96;',
};

export function sanitizeContent(text: string): string {
  return text.replace(/[&<>"'`]/g, (ch) => HTML_ENTITIES[ch]!);
}
