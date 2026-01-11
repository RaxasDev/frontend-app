import { Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils';
import type { CustomerLimitInfo } from '@/types';

/**
 * Props do componente CustomerLimitStatsCard.
 */
export interface CustomerLimitStatsCardProps {
  /** Informações de limite de customers */
  customerLimit: CustomerLimitInfo;
  /** Rota para navegação ao clicar */
  href?: string;
  /** Se está carregando */
  isLoading?: boolean;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Componente de card de estatísticas com limite de customers.
 * Exibe métricas de customers com barra de progresso e indicadores de uso.
 * @param props - Propriedades do componente
 * @returns Componente React do card de limite de customers
 */
export const CustomerLimitStatsCard: React.FC<CustomerLimitStatsCardProps> = ({
  customerLimit,
  href,
  isLoading = false,
  className,
}) => {
  /**
   * Determina a cor da barra de progresso baseado no estado do limite.
   * @returns Classe CSS para cor da barra
   */
  const getProgressBarColor = (): string => {
    if (customerLimit.isLimitReached) {
      return 'bg-destructive';
    }
    if (customerLimit.isNearLimit) {
      return 'bg-yellow-500';
    }
    return 'bg-green-500';
  };

  /**
   * Determina a variante de estilo baseado no estado do limite.
   * @returns Objeto com classes CSS
   */
  const getVariantStyles = () => {
    if (customerLimit.isLimitReached) {
      return {
        border: 'border-red-500/20',
        icon: 'bg-red-500/10 text-red-500',
        accent: 'bg-red-500',
      };
    }
    if (customerLimit.isNearLimit) {
      return {
        border: 'border-yellow-500/20',
        icon: 'bg-yellow-500/10 text-yellow-500',
        accent: 'bg-yellow-500',
      };
    }
    return {
      border: 'border-green-500/20',
      icon: 'bg-green-500/10 text-green-500',
      accent: 'bg-green-500',
    };
  };

  const styles = getVariantStyles();

  const content = (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border p-6 transition-all duration-300 bg-card',
        styles.border,
        href && 'cursor-pointer hover:shadow-lg hover:border-primary/40 hover:-translate-y-1',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1 mr-4">
          <p className="text-sm font-medium text-muted-foreground">Clientes</p>
          {isLoading ? (
            <div className="h-9 w-20 animate-pulse rounded bg-muted" />
          ) : (
            <>
              <p className="text-3xl font-bold tracking-tight">
                {customerLimit.currentCustomers.toLocaleString('pt-BR')}{' '}
                <span className="text-lg font-normal text-muted-foreground">
                  / {customerLimit.maxCustomers.toLocaleString('pt-BR')}
                </span>
              </p>
              
              {/* Barra de Progresso */}
              <div className="space-y-1 pt-2">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn('h-full transition-all duration-300', getProgressBarColor())}
                    style={{ width: `${Math.min(customerLimit.usagePercentage, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {customerLimit.usagePercentage}% utilizado
                </p>
              </div>

              {/* Alertas */}
              {customerLimit.isLimitReached && (
                <p className="text-xs text-destructive font-medium mt-1">
                  Limite atingido!
                </p>
              )}
              {customerLimit.isNearLimit && !customerLimit.isLimitReached && (
                <p className="text-xs text-yellow-600 dark:text-yellow-500 font-medium mt-1">
                  Próximo do limite
                </p>
              )}
            </>
          )}
        </div>
        <div className={cn('rounded-lg p-3', styles.icon)}>
          <Users className="h-6 w-6" />
        </div>
      </div>
      
      {/* Decoração de fundo */}
      <div
        className={cn(
          'absolute -right-4 -bottom-4 h-24 w-24 rounded-full opacity-5',
          styles.accent
        )}
      />
    </div>
  );

  if (href) {
    return <Link to={href}>{content}</Link>;
  }

  return content;
};

export default CustomerLimitStatsCard;
