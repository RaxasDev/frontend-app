import { useAuthStore } from '@/stores';

/**
 * Módulos disponíveis no sistema.
 */
export enum Module {
  NFE = 'nfe',
  DOCUMENTS = 'documents',
  PRODUCTS = 'products',
}

/**
 * Hook para verificar se o usuário tem acesso a um módulo específico.
 *
 * TODO: Implementar lógica real de verificação de licenças quando o backend estiver pronto.
 * Por enquanto, sempre retorna true (acesso liberado para todos os módulos).
 *
 * @param module - Módulo a ser verificado
 * @returns true se o usuário tem acesso ao módulo, false caso contrário
 */
export function useModuleAccess(_module: Module): boolean {
  const user = useAuthStore(state => state.user);

  // Se não há usuário logado, não tem acesso
  if (!user) {
    return false;
  }

  // TODO: Implementar verificação real de licenças
  // Exemplo de implementação futura:
  // const hasLicense = user.licenses?.some(
  //   license => license.module === module && license.active
  // );
  // return hasLicense ?? false;

  // Por enquanto, libera acesso a todos os módulos
  // (será alterado quando o sistema de licenças estiver implementado)
  return true;
}
