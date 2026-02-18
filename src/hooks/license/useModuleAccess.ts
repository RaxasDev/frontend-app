import { useAuthStore } from '@/stores';

/**
 * Módulos disponíveis no sistema.
 */
export enum Module {
  NFE = 'nfe',
}

/**
 * Mapeamento de módulo para o(s) LicenseTypeEnum do backend.
 * Valores devem corresponder ao enum LicenseTypeEnum do C#.
 */
const MODULE_LICENSE_MAP: Record<Module, number[]> = {
  [Module.NFE]: [1], // LicenseTypeEnum.NfeEmitter = 1
};

/**
 * Hook para verificar se o usuário tem acesso a um módulo específico.
 * Verifica se o usuário possui licença ativa correspondente ao módulo.
 * @param module - Módulo a ser verificado
 * @returns true se o usuário tem acesso ao módulo, false caso contrário
 */
export function useModuleAccess(module: Module): boolean {
  const user = useAuthStore(state => state.user);

  if (!user) {
    return false;
  }

  const requiredLicenses = MODULE_LICENSE_MAP[module];
  if (!requiredLicenses) {
    return false;
  }

  const activeLicenses = user.activeLicenses ?? [];
  return requiredLicenses.some(licenseType => activeLicenses.includes(licenseType));
}
