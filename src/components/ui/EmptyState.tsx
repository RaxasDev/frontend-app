import type { ReactNode } from 'react';
import { FileQuestion } from 'lucide-react';
import { cn } from '@/utils';

/**
 * Props do componente EmptyState.
 */
export interface EmptyStateProps {
  /** Ícone a ser exibido */
  icon?: ReactNode;
  /** Título do estado vazio */
  title: string;
  /** Descrição adicional */
  description?: string;
  /** Ação primária (botão, link, etc.) */
  action?: ReactNode;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Componente para exibir estados vazios/sem dados.
 * Útil para listas e tabelas sem registros.
 * @param props - Propriedades do componente
 * @returns Componente React do estado vazio
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div className={cn('empty-state', className)}>
      <div className="empty-state-icon">
        {icon || <FileQuestion className="w-12 h-12" />}
      </div>

      <h3 className="empty-state-title">{title}</h3>

      {description && (
        <p className="empty-state-description">{description}</p>
      )}

      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

export default EmptyState;
