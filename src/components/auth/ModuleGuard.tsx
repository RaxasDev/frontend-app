import { Navigate, Outlet } from 'react-router-dom';
import { RefreshCw, LogOut } from 'lucide-react';
import { Button, LoadingSpinner } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { usePermissionSync, type PermissionSyncStatus } from '@/hooks/license/usePermissionSync';
import { useAuthStore } from '@/stores';
import { authService } from '@/services/auth';
import type { Module } from '@/hooks/license/useModuleAccess';

/**
 * Props do componente ModuleGuard.
 */
interface ModuleGuardProps {
  module: Module;
}

/**
 * Guard de rota que verifica acesso ao modulo e sincroniza permissoes.
 * Usado como elemento de layout em rotas aninhadas do React Router.
 * Faz refresh silencioso do token quando detecta licenca sem permissao.
 * @param props - Props contendo o modulo a ser verificado
 * @returns Outlet com rotas filhas, loading, redirect, ou tela de re-login
 */
export const ModuleGuard: React.FC<ModuleGuardProps> = ({ module }) => {
  const status: PermissionSyncStatus = usePermissionSync(module);
  const clearAuth = useAuthStore(state => state.clearAuth);

  if (status === 'checking') {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-muted-foreground">Verificando permissoes...</p>
        </div>
      </div>
    );
  }

  if (status === 'no-module') {
    return <Navigate to={ROUTES.MODULE_NOT_AVAILABLE} replace />;
  }

  if (status === 'needs-relogin') {
    return <PermissionSyncRequired onLogout={async () => {
      try { await authService.logout(); } catch { /* silent */ }
      clearAuth();
    }} />;
  }

  return <Outlet />;
};

/**
 * Props do componente PermissionSyncRequired.
 */
interface PermissionSyncRequiredProps {
  onLogout: () => void;
}

/**
 * Tela exibida quando as permissoes nao puderam ser sincronizadas automaticamente.
 * Orienta o usuario a fazer login novamente para aplicar as novas permissoes.
 * @param props - Props contendo callback de logout
 * @returns Tela informativa com opcao de re-login
 */
const PermissionSyncRequired: React.FC<PermissionSyncRequiredProps> = ({ onLogout }) => {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-4">
            <RefreshCw className="h-12 w-12 text-primary" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            Permissoes Atualizadas
          </h1>
          <p className="text-muted-foreground">
            Novas permissoes foram atribuidas a sua conta. Para aplica-las,
            faca login novamente.
          </p>
        </div>

        <Button onClick={onLogout} className="gap-2">
          <LogOut className="h-4 w-4" />
          Fazer Login Novamente
        </Button>
      </div>
    </div>
  );
};
