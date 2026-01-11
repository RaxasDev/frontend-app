import * as React from 'react';
import { Calendar } from 'lucide-react';
import { cn } from '@/utils';

/**
 * Props do componente DatePicker.
 */
export interface DatePickerProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Label do campo */
  label?: string;
  /** Mensagem de erro */
  error?: string;
  /** Se o campo está em estado de erro */
  hasError?: boolean;
  /** Se deve mostrar o ícone de calendário */
  showIcon?: boolean;
}

/**
 * Componente DatePicker para seleção de data.
 * Wrapper estilizado sobre o input type="date" nativo.
 * @param props - Propriedades do componente
 * @returns Componente React de seletor de data
 */
const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      className,
      label,
      error,
      hasError,
      showIcon = true,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();
    const isError = hasError || !!error;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-muted-foreground"
          >
            {label}
          </label>
        )}
        <div className="relative w-full">
          {showIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none z-10">
              <Calendar className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type="date"
            disabled={disabled}
            className={cn(
              'date-picker-input',
              'flex h-10 w-full rounded-lg border bg-input text-sm text-foreground',
              'transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary',
              'disabled:cursor-not-allowed disabled:opacity-50',
              showIcon ? 'pl-10 pr-3' : 'px-3',
              isError ? 'border-destructive' : 'border-border',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <span className="text-xs text-destructive">{error}</span>
        )}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

export { DatePicker };
