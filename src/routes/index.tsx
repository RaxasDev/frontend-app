import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from '@/components/auth';
import { MainLayout } from '@/components/layout';
import { PageLoader } from '@/components/ui';
import { ROUTES } from '@/config/routes';

// Páginas carregadas com lazy loading para code splitting
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const HomePage = lazy(() => import('@/pages/home/HomePage'));

// Módulo de NF-e
const NfePage = lazy(() => import('@/pages/nfe/NfePage'));

// Módulo de Documentos
const DocumentsPage = lazy(() => import('@/pages/documents/DocumentsPage'));

// Módulo de Perfil
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));

/**
 * Wrapper para componentes com lazy loading.
 * Exibe PageLoader enquanto o chunk está sendo carregado.
 * @param Component - Componente lazy-loaded
 */
const withSuspense = (Component: React.LazyExoticComponent<React.FC>) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

/**
 * Configuração das rotas da aplicação (Portal do Cliente).
 * Utiliza createBrowserRouter para suporte a data APIs do React Router v6.
 * Implementa code splitting com React.lazy() para otimizar o bundle size.
 *
 * Rotas públicas: Acessíveis sem autenticação, redirecionam se já logado.
 * Rotas protegidas: Requerem autenticação, redirecionam para login se não logado.
 */
export const router = createBrowserRouter([
  // Redireciona raiz para home
  {
    path: '/',
    element: <Navigate to={ROUTES.HOME} replace />,
  },

  // Rota de login (pública)
  {
    path: ROUTES.LOGIN,
    element: (
      <PublicRoute>
        {withSuspense(LoginPage)}
      </PublicRoute>
    ),
  },

  // Rotas protegidas com layout principal
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: ROUTES.HOME,
        element: withSuspense(HomePage),
      },
      // Rota de NF-e
      {
        path: ROUTES.NFE,
        element: withSuspense(NfePage),
      },
      // Rota de Documentos
      {
        path: ROUTES.DOCUMENTS,
        element: withSuspense(DocumentsPage),
      },
      // Rota de Perfil
      {
        path: ROUTES.PROFILE,
        element: withSuspense(ProfilePage),
      },
    ],
  },

  // Página não encontrada
  {
    path: '*',
    element: withSuspense(NotFoundPage),
  },
]);
