import * as React from 'react';
import { cn } from '@/utils';

/**
 * Props do componente Input.
 */
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Ícone à esquerda do input */
  leftIcon?: React.ReactNode;
  /** Ícone à direita do input */
  rightIcon?: React.ReactNode;
  /** Callback para clique no ícone direito */
  onRightIconClick?: () => void;
  /** Mensagem de erro para exibir abaixo do input */
  error?: string;
}

/**
 * Componente Input estilizado com suporte a ícones.
 * Possui transições suaves e focus ring customizado.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, leftIcon, rightIcon, onRightIconClick, error, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            'flex h-11 w-full rounded-lg border border-border bg-input px-4 py-2 text-sm text-foreground',
            'placeholder:text-muted-foreground',
            'transition-all duration-300',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary',
            'disabled:cursor-not-allowed disabled:opacity-50',
            leftIcon && 'pl-11',
            rightIcon && 'pr-11',
            error && 'border-destructive focus-visible:ring-destructive',
            className
          )}
          ref={ref}
          {...props}
        />
        {rightIcon && (
          <button
            type="button"
            onClick={onRightIconClick}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {rightIcon}
          </button>
        )}
        {error && (
          <p className="text-xs text-destructive mt-1">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };
