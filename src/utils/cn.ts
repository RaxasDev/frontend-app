import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utilitário para mesclar classes Tailwind de forma inteligente.
 * Combina clsx para condicionais e tailwind-merge para resolver conflitos.
 * @param inputs - Classes CSS a serem mescladas
 * @returns String de classes otimizada
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
