import type { SelectOption } from '@/components/ui';

/**
 * Tamanho padrao de pagina para listagens.
 */
export const DEFAULT_PAGE_SIZE = 10;

/**
 * Tamanhos de pagina disponiveis para selecao.
 */
export const PAGE_SIZE_OPTIONS: SelectOption[] = [
  { value: '10', label: '10 por página' },
  { value: '20', label: '20 por página' },
  { value: '50', label: '50 por página' },
  { value: '100', label: '100 por página' },
];

/**
 * Valores numericos dos tamanhos de pagina disponiveis.
 */
export const PAGE_SIZES = [10, 20, 50, 100] as const;

/**
 * Tipo para tamanhos de pagina validos.
 */
export type PageSize = typeof PAGE_SIZES[number];
