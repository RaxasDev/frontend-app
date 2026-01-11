import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { THEME_STORAGE_KEY } from '@/config/ui';

/**
 * Tipos de tema disponíveis.
 */
export type Theme = 'light' | 'dark';

/**
 * Interface para o estado do tema.
 */
interface ThemeState {
  /** Tema atual da aplicação */
  theme: Theme;
}

/**
 * Interface para as ações do store de tema.
 */
interface ThemeActions {
  /**
   * Define o tema da aplicação.
   * @param theme - Novo tema a ser aplicado
   */
  setTheme: (theme: Theme) => void;

  /**
   * Alterna entre os temas claro e escuro.
   */
  toggleTheme: () => void;

  /**
   * Verifica se o tema atual é escuro.
   * @returns true se o tema atual é escuro
   */
  isDark: () => boolean;
}

/**
 * Aplica o tema no elemento HTML.
 * @param theme - Tema a ser aplicado
 */
const applyThemeToDocument = (theme: Theme): void => {
  const root = document.documentElement;
  
  if (theme === 'light') {
    root.classList.add('light');
  } else {
    root.classList.remove('light');
  }
};

/**
 * Store Zustand para gerenciamento de tema.
 * Persiste a preferência no localStorage.
 */
export const useThemeStore = create<ThemeState & ThemeActions>()(
  persist(
    (set, get) => ({
      theme: 'light',

      setTheme: (theme) => {
        applyThemeToDocument(theme);
        set({ theme });
      },

      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme: Theme = currentTheme === 'dark' ? 'light' : 'dark';
        applyThemeToDocument(newTheme);
        set({ theme: newTheme });
      },

      isDark: () => get().theme === 'dark',
    }),
    {
      name: THEME_STORAGE_KEY,
      onRehydrateStorage: () => (state) => {
        // Aplica o tema ao carregar do localStorage
        if (state?.theme) {
          applyThemeToDocument(state.theme);
        }
      },
    }
  )
);
