import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/config/routes';
import { LoadingSpinner } from '@/components/ui';
import { UserType } from '@/types';

/**
 * Props do componente ProtectedRoute.
 */
interface ProtectedRouteProps {
  /** Componente filho a ser renderizado se autenticado */
  children: React.ReactNode;
  /** Se true, redireciona usuários autenticados (útil para páginas de login) */
  redirectIfAuthenticated?: boolean;
  /** Rota para redirecionamento quando não autenticado */
  redirectTo?: string;
}

/**
 * Componente que protege rotas que requerem autenticação.
 * Redireciona para login se o usuário não estiver autenticado.
 * 
 * A verificação de autenticação é baseada no estado persistido no localStorage.
 * O refresh do token acontece automaticamente via interceptor do axios quando
 * uma requisição retorna 401.
 *
 * @param props - Props do componente
 * @returns Elemento React com a rota protegida ou redirecionamento
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  redirectIfAuthenticated = false,
  redirectTo = ROUTES.LOGIN,
}) => {
  const location = useLocation();
  const { 
    isAuthenticated, 
    isRefreshing, 
    isLoading,
    setIsLoading,
    user,
    clearAuth,
  } = useAuthStore();

  // Efeito para marcar que o carregamento inicial terminou
  // Não faz requisições - apenas verifica o estado persistido
  useEffect(() => {
    if (isLoading) {
      // Apenas marca que o carregamento terminou
      // A autenticação é verificada pelo estado persistido no localStorage
      setIsLoading(false);
    }
  }, [isLoading, setIsLoading]);

  // Mostra loading enquanto verifica estado inicial ou durante refresh
  if (isLoading || isRefreshing) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-background">
        <div className="flex flex-col items-center gap-4">
          <LoadingSpinner size="lg" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  // Para páginas como login: redireciona se já autenticado
  if (redirectIfAuthenticated && isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  // Para páginas protegidas: redireciona se não autenticado
  if (!redirectIfAuthenticated && !isAuthenticated) {
    // Salva a localização atual para redirecionar após login
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Verifica se o usuario e Collaborator (unico tipo permitido neste portal)
  if (!redirectIfAuthenticated && isAuthenticated && user?.userType !== UserType.Collaborator) {
    // Limpa a autenticacao e redireciona para login
    clearAuth();
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <>{children}</>;
};

/**
 * Componente que envolve rotas públicas (login, etc.).
 * Redireciona para dashboard se o usuário já estiver autenticado.
 *
 * @param props - Props do componente
 * @returns Elemento React com a rota pública ou redirecionamento
 */
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <ProtectedRoute redirectIfAuthenticated>{children}</ProtectedRoute>;
};
