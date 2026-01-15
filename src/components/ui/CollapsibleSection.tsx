import { useState, useCallback, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils';

/**
 * Props do componente CollapsibleSection.
 */
interface CollapsibleSectionProps {
  /** Título da seção */
  title: string;
  /** Ícone opcional a ser exibido antes do título */
  icon?: LucideIcon;
  /** Contador de itens (ex: "(3)") */
  itemCount?: number;
  /** Se a seção inicia expandida */
  defaultExpanded?: boolean;
  /** Conteúdo da seção */
  children: ReactNode;
  /** Classes CSS adicionais para o container */
  className?: string;
  /** Classes CSS adicionais para o conteúdo */
  contentClassName?: string;
  /** Variante de estilo */
  variant?: 'default' | 'card';
}

/**
 * Componente de seção expansível/retrátil.
 * Permite exibir conteúdo que pode ser expandido ou retraído pelo usuário.
 *
 * @example
 * ```tsx
 * <CollapsibleSection
 *   title="Socios e Administradores"
 *   icon={Users}
 *   itemCount={3}
 *   defaultExpanded={false}
 * >
 *   <PartnersList partners={partners} />
 * </CollapsibleSection>
 * ```
 */
export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  icon: Icon,
  itemCount,
  defaultExpanded = false,
  children,
  className,
  contentClassName,
  variant = 'default',
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  /**
   * Alterna o estado de expansão da seção.
   */
  const toggleExpanded = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const ChevronIcon = isExpanded ? ChevronDown : ChevronRight;

  const containerStyles = cn(
    'rounded-lg border border-border overflow-hidden',
    variant === 'card' && 'bg-card shadow-sm',
    className
  );

  const headerStyles = cn(
    'w-full flex items-center gap-3 px-4 py-3 cursor-pointer select-none',
    'bg-transparent hover:bg-muted/50 transition-colors duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset',
    isExpanded && 'border-b border-border'
  );

  const contentStyles = cn(
    'overflow-hidden transition-all duration-200 ease-in-out',
    isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0',
    contentClassName
  );

  return (
    <div className={containerStyles}>
      <button
        type="button"
        onClick={toggleExpanded}
        className={headerStyles}
        aria-expanded={isExpanded}
      >
        <ChevronIcon className="w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-200" />
        
        {Icon && (
          <div className="p-1.5 rounded-md bg-primary/10 flex-shrink-0">
            <Icon className="w-4 h-4 text-primary" />
          </div>
        )}
        
        <span className="font-medium text-sm flex-1 text-left">{title}</span>
        
        {typeof itemCount === 'number' && (
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full flex-shrink-0">
            {itemCount}
          </span>
        )}
      </button>

      <div className={contentStyles}>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

export default CollapsibleSection;
