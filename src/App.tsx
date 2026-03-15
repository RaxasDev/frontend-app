import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { router } from "@/routes";
import { ToastProvider, useToast, setGlobalToast } from "@/components/ui/ToastProvider";
import { useThemeStore } from "@/stores";
import { getIndexedDBPersister, DYNAMIC_QUERY_CONFIG } from "@/lib/cache";
import { useSignalRCache } from "@/hooks/useSignalRCache";

/**
 * Cliente do React Query para gerenciamento de estado server-side.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DYNAMIC_QUERY_CONFIG.staleTime,
      gcTime: DYNAMIC_QUERY_CONFIG.gcTime,
      retry: 1,
    },
  },
});

type QueryClientGlobal = {
  __APP_QUERY_CLIENT__?: QueryClient;
};

(globalThis as QueryClientGlobal).__APP_QUERY_CLIENT__ = queryClient;

/**
 * Persister para IndexedDB.
 */
const persister = getIndexedDBPersister();

/**
 * Configuracao de persistencia.
 */
const persistOptions = {
  persister,
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 dias
  buster: "1.0.0", // Incrementar para invalidar cache antigo
};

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
  const theme = useThemeStore(state => state.theme);

  useEffect(() => {
    // Aplica a classe do tema ao elemento HTML
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
  }, [theme]);

  return <>{children}</>;
};

/**
 * Componente que inicializa a invalidacao de cache via SignalR.
 * Registra handlers para eventos de cache.
 */
const CacheInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useSignalRCache();
  return <>{children}</>;
};

/**
 * Componente raiz da aplicação.
 * Configura providers globais e o sistema de rotas.
 */
function App() {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <ToastProvider maxToasts={5}>
        <ToastInitializer>
          <ThemeInitializer>
            <CacheInitializer>
              <RouterProvider router={router} />
            </CacheInitializer>
          </ThemeInitializer>
        </ToastInitializer>
      </ToastProvider>
    </PersistQueryClientProvider>
  );
}

export default App;
