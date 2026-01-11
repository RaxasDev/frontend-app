import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

/**
 * Variantes de estilo para o componente Badge.
 */
const badgeVariants = cva(
  'badge',
  {
    variants: {
      variant: {
        default: 'badge-default',
        primary: 'badge-primary',
        secondary: 'badge-secondary',
        success: 'badge-success',
        warning: 'badge-warning',
        danger: 'badge-danger',
        outline: 'badge-outline',
      },
      size: {
        sm: 'badge-sm',
        md: 'badge-md',
        lg: 'badge-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

/**
 * Props do componente Badge.
 */
export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Ícone opcional antes do texto */
  icon?: React.ReactNode;
}

/**
 * Componente Badge para exibir status ou categorias.
 * @param props - Propriedades do componente
 * @returns Componente React do badge
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, icon, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant, size }), className)}
        {...props}
      >
        {icon && <span className="badge-icon">{icon}</span>}
        {children}
      </span>
    );
  }
);
Badge.displayName = 'Badge';

export { badgeVariants };
