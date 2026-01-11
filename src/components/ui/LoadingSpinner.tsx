import * as React from 'react';
import { cn } from '@/utils';

/**
 * Props do componente LoadingSpinner.
 */
interface LoadingSpinnerProps {
  /** Tamanho do spinner */
  size?: 'sm' | 'md' | 'lg';
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Mapeamento de tamanhos para classes CSS.
 */
const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
} as const;

/**
 * Componente de spinner de carregamento com animação suave.
 * Utiliza círculos concêntricos para efeito visual moderno.
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
}) => {
  return (
    <div className={cn('relative', sizeClasses[size], className)}>
      <div
        className={cn(
          'absolute inset-0 rounded-full border-2 border-primary/20',
          sizeClasses[size]
        )}
      />
      <div
        className={cn(
          'absolute inset-0 rounded-full border-2 border-t-primary animate-spin',
          sizeClasses[size]
        )}
      />
    </div>
  );
};

LoadingSpinner.displayName = 'LoadingSpinner';

export { LoadingSpinner };
