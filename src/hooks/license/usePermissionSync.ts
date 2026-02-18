import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '@/stores';
import { authService } from '@/services/auth';
import { Module } from './useModuleAccess';

/**
 * Permissao sentinela por modulo: se ausente apos refresh, o modulo nao esta sincronizado.
 */
const MODULE_SENTINEL_PERMISSIONS: Record<Module, string> = {
  [Module.NFE]: 'fiscal.view',
};

/**
 * Mapeamento de modulo para LicenseTypeEnum do backend.
 */
const MODULE_LICENSE_MAP: Record<Module, number[]> = {
  [Module.NFE]: [1], // LicenseTypeEnum.NfeEmitter = 1
};

/**
 * Status da sincronizacao de permissoes com licencas.
 */
export type PermissionSyncStatus = 'checking' | 'synced' | 'no-module' | 'needs-relogin';

/**
 * Calcula o status inicial de forma sincrona para evitar flash de "checking".
 */
function computeInitialStatus(module: Module, user: { permissions?: string[]; activeLicenses?: number[] } | null): PermissionSyncStatus {
  if (!user) return 'no-module';

  const sentinelPermission = MODULE_SENTINEL_PERMISSIONS[module];
  if (!sentinelPermission) return 'synced';

  const hasPermission = user.permissions?.includes(sentinelPermission) ?? false;
  if (hasPermission) return 'synced';

  return 'checking';
}

/**
 * Verifica se as permissoes do usuario estao sincronizadas com suas licencas.
 * Se detectar licenca ativa sem permissao correspondente, faz refresh silencioso do token.
 * O refresh acontece no maximo uma vez por montagem do componente.
 * @param module - Modulo a ser verificado
 * @returns Status da sincronizacao de permissoes
 */
export function usePermissionSync(module: Module): PermissionSyncStatus {
  const user = useAuthStore(state => state.user);
  const updateAuth = useAuthStore(state => state.updateAuth);
  const selectedTenantId = useAuthStore(state => state.selectedTenantId);
  const [status, setStatus] = useState<PermissionSyncStatus>(() => computeInitialStatus(module, user));
  const hasAttemptedRefresh = useRef(false);

  useEffect(() => {
    if (!user) {
      setStatus('no-module');
      return;
    }

    const sentinelPermission = MODULE_SENTINEL_PERMISSIONS[module];
    if (!sentinelPermission) {
      setStatus('synced');
      return;
    }

    const hasPermission = user.permissions?.includes(sentinelPermission) ?? false;

    if (hasPermission) {
      setStatus('synced');
      return;
    }

    if (hasAttemptedRefresh.current) {
      const activeLicenses = user.activeLicenses ?? [];
      const requiredLicenses = MODULE_LICENSE_MAP[module] ?? [];
      const hasLicense = requiredLicenses.some(lt => activeLicenses.includes(lt));

      setStatus(hasLicense ? 'needs-relogin' : 'no-module');
      return;
    }

    const doSilentRefresh = async () => {
      hasAttemptedRefresh.current = true;
      setStatus('checking');

      try {
        const response = await authService.refreshToken({
          tenantId: selectedTenantId ?? undefined,
        });

        updateAuth({
          expiresIn: response.expiresIn,
          user: response.user,
          tenants: response.tenants,
        });
      } catch {
        const activeLicenses = user.activeLicenses ?? [];
        const requiredLicenses = MODULE_LICENSE_MAP[module] ?? [];
        const hasLicense = requiredLicenses.some(lt => activeLicenses.includes(lt));

        setStatus(hasLicense ? 'needs-relogin' : 'no-module');
      }
    };

    doSilentRefresh();
  }, [module, user, updateAuth, selectedTenantId]);

  return status;
}
