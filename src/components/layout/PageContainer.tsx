import type { ReactNode } from 'react';
import { cn } from '@/utils';

/**
 * Props do componente PageContainer.
 */
export interface PageContainerProps {
  /** Título da página */
  title?: string;
  /** Descrição/subtítulo da página */
  description?: string;
  /** Ações do header da página (botões, etc.) */
  actions?: ReactNode;
  /** Conteúdo da página */
  children: ReactNode;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Container padrão para páginas.
 * Fornece estrutura consistente com header e área de conteúdo.
 * @param props - Propriedades do componente
 * @returns Componente React do container de página
 */
export const PageContainer: React.FC<PageContainerProps> = ({
  title,
  description,
  actions,
  children,
  className,
}) => {
  return (
    <div className={cn('page-container', className)}>
      {/* Header da Página */}
      {(title || actions) && (
        <div className="page-header">
          <div className="page-header-text">
            {title && <h1 className="page-title">{title}</h1>}
            {description && <p className="page-description">{description}</p>}
          </div>
          {actions && <div className="page-actions">{actions}</div>}
        </div>
      )}

      {/* Conteúdo */}
      <div className="page-content">{children}</div>
    </div>
  );
};

export default PageContainer;
