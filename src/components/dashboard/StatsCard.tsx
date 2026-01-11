import { type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils';

/**
 * Props do componente StatsCard.
 */
export interface StatsCardProps {
  /** Título do card */
  title: string;
  /** Valor numérico a exibir */
  value: number;
  /** Ícone do Lucide */
  icon: LucideIcon;
  /** Descrição adicional */
  description?: string;
  /** Rota para navegação ao clicar */
  href?: string;
  /** Variante de cor */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  /** Se está carregando */
  isLoading?: boolean;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Mapeamento de variantes para classes CSS.
 */
const variantStyles = {
  default: {
    bg: 'bg-card',
    icon: 'bg-muted text-muted-foreground',
    border: 'border-border',
  },
  primary: {
    bg: 'bg-card',
    icon: 'bg-primary/10 text-primary',
    border: 'border-primary/20',
  },
  success: {
    bg: 'bg-card',
    icon: 'bg-green-500/10 text-green-500',
    border: 'border-green-500/20',
  },
  warning: {
    bg: 'bg-card',
    icon: 'bg-yellow-500/10 text-yellow-500',
    border: 'border-yellow-500/20',
  },
  danger: {
    bg: 'bg-card',
    icon: 'bg-red-500/10 text-red-500',
    border: 'border-red-500/20',
  },
} as const;

/**
 * Componente de card de estatísticas.
 * Exibe métricas com ícone, valor e descrição opcional.
 * @param props - Propriedades do componente
 * @returns Componente React do card de estatísticas
 */
export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon: Icon,
  description,
  href,
  variant = 'default',
  isLoading = false,
  className,
}) => {
  const styles = variantStyles[variant];

  const content = (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border p-6 transition-all duration-300',
        styles.bg,
        styles.border,
        href && 'cursor-pointer hover:shadow-lg hover:border-primary/40 hover:-translate-y-1',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {isLoading ? (
            <div className="h-9 w-20 animate-pulse rounded bg-muted" />
          ) : (
            <p className="text-3xl font-bold tracking-tight">
              {value.toLocaleString('pt-BR')}
            </p>
          )}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <div className={cn('rounded-lg p-3', styles.icon)}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      
      {/* Decoração de fundo */}
      <div
        className={cn(
          'absolute -right-4 -bottom-4 h-24 w-24 rounded-full opacity-5',
          variant === 'primary' && 'bg-primary',
          variant === 'success' && 'bg-green-500',
          variant === 'warning' && 'bg-yellow-500',
          variant === 'danger' && 'bg-red-500',
          variant === 'default' && 'bg-muted-foreground'
        )}
      />
    </div>
  );

  if (href) {
    return <Link to={href}>{content}</Link>;
  }

  return content;
};

export default StatsCard;
