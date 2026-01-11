import * as React from 'react';
import { cn } from '@/utils';
import { Check } from 'lucide-react';

/**
 * Props do componente Checkbox.
 */
export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Label do checkbox */
  label?: string;
  /** Descrição auxiliar */
  description?: string;
}

/**
 * Componente Checkbox estilizado com suporte a label e descrição.
 * Possui transições suaves e focus ring customizado.
 */
const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, checked, ...props }, ref) => {
    const inputId = id || React.useId();

    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center justify-center">
          <input
            type="checkbox"
            id={inputId}
            checked={checked}
            className="peer sr-only"
            ref={ref}
            {...props}
          />
          <div
            className={cn(
              'h-5 w-5 rounded border border-border bg-input cursor-pointer',
              'flex items-center justify-center',
              'transition-all duration-200',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2',
              'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
              'peer-checked:bg-primary peer-checked:border-primary',
              className
            )}
            onClick={() => {
              const input = document.getElementById(inputId) as HTMLInputElement;
              if (input && !input.disabled) {
                input.click();
              }
            }}
          >
            {checked && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
          </div>
        </div>
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={inputId}
                className={cn(
                  'text-sm font-medium leading-none cursor-pointer',
                  'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <span className="text-xs text-muted-foreground mt-1">
                {description}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export { Checkbox };
