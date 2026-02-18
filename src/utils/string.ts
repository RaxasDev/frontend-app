/**
 * Converte uma string para Title Case.
 * Cada palavra inicia com letra maiúscula e o restante em minúsculas.
 * Preposições e artigos curtos (de, da, do, e, etc.) ficam em minúsculas,
 * exceto quando são a primeira palavra.
 * @param value - Texto a ser convertido
 * @returns Texto em Title Case
 */
export function toTitleCase(value: string | null | undefined): string {
  if (!value) return '';

  const lowerWords = new Set([
    'de', 'da', 'do', 'das', 'dos',
    'e', 'ou', 'em', 'na', 'no', 'nas', 'nos',
    'a', 'o', 'as', 'os', 'um', 'uma',
    'com', 'por', 'para', 'sem', 'sob', 'sobre',
  ]);

  return value
    .toLowerCase()
    .split(' ')
    .filter((w) => w.length > 0)
    .map((word, index) => {
      if (index > 0 && lowerWords.has(word)) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}
