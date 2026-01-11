import { useThemeStore, type Theme } from '@/stores';

/**
 * Interface de retorno do hook useTheme.
 */
interface UseThemeReturn {
  /** Tema atual da aplicação */
  theme: Theme;
  /** Se o tema atual é escuro */
  isDark: boolean;
  /** Se o tema atual é claro */
  isLight: boolean;
  /** Define um tema específico */
  setTheme: (theme: Theme) => void;
  /** Alterna entre claro e escuro */
  toggleTheme: () => void;
}

/**
 * Hook para gerenciamento de tema da aplicação.
 * Fornece acesso ao tema atual e funções para alterá-lo.
 * @returns Objeto com tema atual e funções de controle
 */
export function useTheme(): UseThemeReturn {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return {
    theme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    setTheme,
    toggleTheme,
  };
}
