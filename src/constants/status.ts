import { EntityStatus } from '@/types/user/EntityStatus';
import type { SelectOption } from '@/components/ui';

/**
 * Configuracao de badge para cada status de entidade.
 */
export const STATUS_CONFIG: Record<EntityStatus, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  [EntityStatus.Active]: { label: 'Ativo', variant: 'success' },
  [EntityStatus.Inactive]: { label: 'Inativo', variant: 'warning' },
  [EntityStatus.Deleted]: { label: 'Excluído', variant: 'danger' },
};

/**
 * Opcoes de select para status de entidade (sem Deleted).
 */
export const STATUS_OPTIONS: SelectOption[] = [
  { value: String(EntityStatus.Active), label: 'Ativo' },
  { value: String(EntityStatus.Inactive), label: 'Inativo' },
];

/**
 * Retorna a configuracao de status para um determinado EntityStatus.
 * @param status - O status da entidade
 * @returns Configuracao com label e variant para badge
 */
export function getStatusConfig(status: EntityStatus) {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG[EntityStatus.Active];
}
