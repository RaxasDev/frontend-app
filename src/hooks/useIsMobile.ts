import { useState, useEffect } from 'react';
import { BREAKPOINT_LG } from '@/config/ui';

/**
 * Hook para detectar se o viewport é mobile.
 * Usa o breakpoint LG (1024px) para consistência com o CSS do layout.
 * @param breakpoint - Breakpoint em pixels (padrão: 1024)
 * @returns true se o viewport for menor que o breakpoint
 */
export function useIsMobile(breakpoint: number = BREAKPOINT_LG): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };

    // Verificação inicial
    checkIsMobile();

    // Listener para redimensionamento
    window.addEventListener('resize', checkIsMobile);

    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, [breakpoint]);

  return isMobile;
}
