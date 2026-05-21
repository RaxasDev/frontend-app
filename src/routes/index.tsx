import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicRoute, ModuleGuard } from '@/components/auth';
import { MainLayout } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { Module } from '@/hooks/license/useModuleAccess';

// Páginas carregadas com lazy loading para code splitting
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const HomePage = lazy(() => import('@/pages/home/HomePage'));

// Módulo de NF-e
const NfePage = lazy(() => import('@/pages/nfe/NfePage'));
const NfeViewPage = lazy(() => import('@/pages/nfe/NfeViewPage'));
const NfeCreatePage = lazy(() => import('@/pages/nfe/NfeCreatePage'));

// Módulo de Produtos
const ProductsPage = lazy(() => import('@/pages/products/ProductsPage'));
const ProductCreatePage = lazy(() => import('@/pages/products/ProductCreatePage'));
const ProductEditPage = lazy(() => import('@/pages/products/ProductEditPage'));
const ProductViewPage = lazy(() => import('@/pages/products/ProductViewPage'));

// Módulo de Certificado
const CertificatePage = lazy(() => import('@/pages/certificate/CertificatePage'));

// Módulo de Documentos
const DocumentsPage = lazy(() => import('@/pages/documents'));

// Módulo de Perfil
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));

// Módulo Não Disponível
const ModuleNotAvailablePage = lazy(() => import('@/pages/module-not-available'));


/**
 * Wrapper para componentes com lazy loading.
 * Usa fallback null para evitar loading duplo (a tabela/conteudo ja tem seu proprio loading).
 * @param Component - Componente lazy-loaded
 */
const withSuspense = (Component: React.LazyExoticComponent<React.FC>) => (
  <Suspense fallback={null}>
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

  // Rota de "Esqueci minha senha" (pública)
  {
    path: ROUTES.FORGOT_PASSWORD,
    element: (
      <PublicRoute>
        {withSuspense(ForgotPasswordPage)}
      </PublicRoute>
    ),
  },

  // Rota de "Redefinir senha" (pública)
  {
    path: ROUTES.RESET_PASSWORD,
    element: (
      <PublicRoute>
        {withSuspense(ResetPasswordPage)}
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
      // Rotas fiscais (NFe + Produtos) protegidas por ModuleGuard
      {
        element: <ModuleGuard module={Module.NFE} />,
        children: [
          {
            path: ROUTES.NFE,
            element: withSuspense(NfePage),
          },
          {
            path: `${ROUTES.NFE}/view/:id`,
            element: withSuspense(NfeViewPage),
          },
          {
            path: `${ROUTES.NFE}/create`,
            element: withSuspense(NfeCreatePage),
          },
          {
            path: ROUTES.PRODUCTS,
            element: withSuspense(ProductsPage),
          },
          {
            path: `${ROUTES.PRODUCTS}/create`,
            element: withSuspense(ProductCreatePage),
          },
          {
            path: `${ROUTES.PRODUCTS}/view/:id`,
            element: withSuspense(ProductViewPage),
          },
          {
            path: `${ROUTES.PRODUCTS}/edit/:id`,
            element: withSuspense(ProductEditPage),
          },
        ],
      },
      // Rota de Certificado
      {
        path: ROUTES.CERTIFICATE,
        element: withSuspense(CertificatePage),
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
      // Rota de Módulo Não Disponível
      {
        path: ROUTES.MODULE_NOT_AVAILABLE,
        element: withSuspense(ModuleNotAvailablePage),
      },
    ],
  },

  // Página não encontrada
  {
    path: '*',
    element: withSuspense(NotFoundPage),
  },
]);
