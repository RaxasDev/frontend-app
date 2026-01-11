import * as React from 'react';
import { cn } from '@/utils';
import { LoadingSpinner } from './LoadingSpinner';

/**
 * Props do componente PageLoader.
 */
interface PageLoaderProps {
  /** Mensagem opcional de carregamento */
  message?: string;
  /** Classes CSS adicionais */
  className?: string;
  /** Tamanho do spinner */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Componente de loading para páginas inteiras.
 * Utilizado como fallback do React.lazy() para code splitting.
 * Exibe um spinner centralizado na tela com mensagem opcional.
 */
const PageLoader: React.FC<PageLoaderProps> = ({
  message = 'Carregando...',
  className,
  size = 'lg',
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center min-h-[50vh] gap-4',
        className
      )}
    >
      <LoadingSpinner size={size} />
      {message && (
        <p className="text-sm text-muted-foreground animate-pulse">{message}</p>
      )}
    </div>
  );
};

PageLoader.displayName = 'PageLoader';

export { PageLoader };
export type { PageLoaderProps };
