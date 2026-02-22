import * as React from 'react';
import { format, parse, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from './Button';
import { Calendar } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';

/**
 * Props do componente DatePicker.
 */
export interface DatePickerProps {
  /** Valor da data no formato ISO (YYYY-MM-DD) ou objeto Date */
  value?: string | Date;
  /** Callback chamado quando a data muda */
  onChange?: (value: string) => void;
  /** Label do campo */
  label?: string;
  /** Elemento adicional exibido apos a label (ex: icone de ajuda com tooltip) */
  labelSuffix?: React.ReactNode;
  /** Mensagem de erro */
  error?: string;
  /** Se o campo está em estado de erro */
  hasError?: boolean;
  /** Placeholder do campo */
  placeholder?: string;
  /** Se o campo está desabilitado */
  disabled?: boolean;
  /** Classes CSS adicionais */
  className?: string;
  /** ID do campo */
  id?: string;
  /** Nome do campo para formulários */
  name?: string;
  /** Data mínima permitida */
  minDate?: Date;
  /** Data máxima permitida */
  maxDate?: Date;
}

function parseDate(value?: string | Date): Date | undefined {
  if (!value) return undefined;

  if (value instanceof Date) {
    return isValid(value) ? value : undefined;
  }

  const parsed = parse(value, 'yyyy-MM-dd', new Date());
  return isValid(parsed) ? parsed : undefined;
}

function formatToIso(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function formatForDisplay(date: Date): string {
  return format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
}

const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      label,
      labelSuffix,
      error,
      hasError,
      placeholder = 'Selecione uma data',
      disabled = false,
      className,
      id,
      name,
      minDate,
      maxDate,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const inputId = id || React.useId();
    const isError = hasError || !!error;

    const selectedDate = parseDate(value);

    const handleSelect = (date: Date | undefined) => {
      if (date && onChange) {
        onChange(formatToIso(date));
      }
      setOpen(false);
    };

    return (
      <div className={cn('flex flex-col gap-1.5 w-full', className)}>
        {label && (
          <label
            htmlFor={inputId}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
          >
            {label}
            {labelSuffix}
          </label>
        )}

        {name && (
          <input
            type="hidden"
            name={name}
            value={selectedDate ? formatToIso(selectedDate) : ''}
          />
        )}

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              ref={ref}
              id={inputId}
              type="button"
              variant="outline"
              disabled={disabled}
              className={cn(
                'w-full justify-start text-left font-normal h-10',
                !selectedDate && 'text-muted-foreground',
                isError && 'border-destructive',
                disabled && 'cursor-not-allowed opacity-50'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? formatForDisplay(selectedDate) : placeholder}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleSelect}
              disabled={(date) => {
                if (minDate && date < minDate) return true;
                if (maxDate && date > maxDate) return true;
                return false;
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {error && (
          <span className="text-xs text-destructive">{error}</span>
        )}
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

export { DatePicker };
