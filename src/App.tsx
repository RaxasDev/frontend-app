import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router } from '@/routes';
import { ToastProvider, useToast, setGlobalToast } from '@/components/ui/ToastProvider';
import { useThemeStore } from '@/stores';

/**
 * Cliente do React Query para gerenciamento de estado server-side.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      retry: 1,
    },
  },
});

/**
 * Componente interno que configura o toast global.
 * Necessário para acessar o contexto do ToastProvider.
 */
const ToastInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const toast = useToast();

  useEffect(() => {
    // Configura o toast global para uso no interceptador HTTP
    setGlobalToast(toast);
  }, [toast]);

  return <>{children}</>;
};

/**
 * Componente que inicializa o tema da aplicação.
 * Aplica a classe do tema ao elemento HTML na montagem.
 */
const ThemeInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    // Aplica a classe do tema ao elemento HTML
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
  }, [theme]);

  return <>{children}</>;
};

/**
 * Componente raiz da aplicação.
 * Configura providers globais e o sistema de rotas.
 */
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider maxToasts={5}>
        <ToastInitializer>
          <ThemeInitializer>
            <RouterProvider router={router} />
          </ThemeInitializer>
        </ToastInitializer>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
