/**
 * A plain-text excerpt from the first real paragraph of a Markdown body,
 * used as the meta description when a page doesn't set one.
 */
export function excerpt(markdown: string | undefined, max = 155): string | undefined {
  if (!markdown) return undefined;
  const blocks = markdown
    .replace(/^(import|export)\s.*$/gm, '')
    .replace(/^```[\s\S]*?^```.*$/gm, '')
    .replace(/^~~~[\s\S]*?^~~~.*$/gm, '')
    // A heading underlined with === or --- goes, with its underline.
    .replace(/^.+\n(=+|-+)[ \t]*$/gm, '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    // Kbd and other inline tags can open a paragraph; block tags and components can't.
    .filter((block) => block && !/^(#|>|<(?!\/?(a|abbr|b|code|em|i|kbd|mark|q|s|small|span|strong|sub|sup)\b)|!\[|\||[-*+] |\d+\. |---|\[[^\]]+\]:)/.test(block));
  const first = blocks[0];
  if (!first) return undefined;
  const text = first
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[\^[^\]]+\]/g, '') // footnote references
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1') // reference links
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/\*\*(\S|\S.*?\S)\*\*/g, '$1')
    .replace(/\*(\S|\S.*?\S)\*/g, '$1')
    .replace(/\b__(\S|\S.*?\S)__\b/g, '$1')
    .replace(/\b_(\S|\S.*?\S)_\b/g, '$1')
    .replace(/~~(\S|\S.*?\S)~~/g, '$1')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')}…`;
}
