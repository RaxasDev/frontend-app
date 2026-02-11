import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/utils';

/**
 * Props do componente Card.
 */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Variante visual do card */
  variant?: 'default' | 'bordered' | 'elevated';
  /** Se o card deve preencher o espaço disponível (para tabelas) */
  fill?: boolean;
}

/**
 * Componente Card base.
 * Container estilizado para agrupar conteúdo relacionado.
 * @param props - Propriedades do componente
 * @returns Componente React do card
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', fill = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'card',
          variant === 'bordered' && 'card-bordered',
          variant === 'elevated' && 'card-elevated',
          fill && 'card-fill',
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';

/**
 * Props do componente CardHeader.
 */
export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Cabeçalho do Card.
 */
export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('card-header', className)} {...props} />
    );
  }
);
CardHeader.displayName = 'CardHeader';

/**
 * Props do componente CardTitle.
 */
export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

/**
 * Título do Card.
 */
export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, ...props }, ref) => {
    return (
      <h3 ref={ref} className={cn('card-title', className)} {...props} />
    );
  }
);
CardTitle.displayName = 'CardTitle';

/**
 * Props do componente CardDescription.
 */
export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

/**
 * Descrição do Card.
 */
export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, ...props }, ref) => {
    return (
      <p ref={ref} className={cn('card-description', className)} {...props} />
    );
  }
);
CardDescription.displayName = 'CardDescription';

/**
 * Props do componente CardContent.
 */
export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Se o conteúdo deve preencher o espaço disponível (padding 0 para tabelas) */
  fill?: boolean;
}

/**
 * Conteúdo principal do Card.
 */
export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, fill = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'card-content',
          fill && 'card-content-fill',
          className
        )}
        {...props}
      />
    );
  }
);
CardContent.displayName = 'CardContent';

/**
 * Props do componente CardFooter.
 */
export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Rodapé do Card.
 */
export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('card-footer', className)} {...props} />
    );
  }
);
CardFooter.displayName = 'CardFooter';
