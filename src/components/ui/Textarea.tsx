import * as React from 'react';
import { cn } from '@/utils';

/**
 * Props do componente Textarea.
 */
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Se deve redimensionar automaticamente */
  autoResize?: boolean;
}

/**
 * Componente Textarea estilizado.
 * Possui transições suaves e focus ring customizado.
 * @param props - Propriedades do componente
 * @returns Componente React do textarea
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, autoResize, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[80px] w-full rounded-lg border border-border bg-input px-4 py-3 text-sm text-foreground',
          'placeholder:text-muted-foreground',
          'transition-all duration-300',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary',
          'disabled:cursor-not-allowed disabled:opacity-50',
          autoResize && 'resize-none overflow-hidden',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
