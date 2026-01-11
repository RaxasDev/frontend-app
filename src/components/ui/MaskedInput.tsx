import * as React from 'react';
import { cn, applyMask, unmask, type MaskType } from '@/utils';

/**
 * Props do componente MaskedInput.
 */
export interface MaskedInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  /** Tipo de máscara a aplicar */
  mask: MaskType;
  /** Valor do input */
  value?: string;
  /** Callback quando o valor muda (retorna valor sem máscara) */
  onChange?: (value: string) => void;
  /** Se deve retornar o valor com máscara no onChange */
  returnMaskedValue?: boolean;
  /** Ícone à esquerda do input */
  leftIcon?: React.ReactNode;
  /** Ícone à direita do input */
  rightIcon?: React.ReactNode;
  /** Callback para clique no ícone direito */
  onRightIconClick?: () => void;
}

/**
 * Componente de Input com máscara.
 * Aplica formatação automática enquanto o usuário digita.
 * @param props - Propriedades do componente
 * @returns Componente React do input mascarado
 */
const MaskedInput = React.forwardRef<HTMLInputElement, MaskedInputProps>(
  (
    {
      className,
      mask,
      value = '',
      onChange,
      returnMaskedValue = false,
      leftIcon,
      rightIcon,
      onRightIconClick,
      ...props
    },
    ref
  ) => {
    /**
     * Manipula a mudança de valor aplicando a máscara.
     * @param e - Evento de mudança do input
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
      const rawValue = e.target.value;
      const maskedValue = applyMask(rawValue, mask);
      
      if (onChange) {
        onChange(returnMaskedValue ? maskedValue : unmask(maskedValue));
      }
    };

    // Aplica máscara ao valor atual para exibição
    const displayValue = applyMask(value, mask);

    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          type="text"
          className={cn(
            'flex h-11 w-full rounded-lg border border-border bg-input px-4 py-2 text-sm text-foreground',
            'placeholder:text-muted-foreground',
            'transition-all duration-300',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary',
            'disabled:cursor-not-allowed disabled:opacity-50',
            leftIcon && 'pl-11',
            rightIcon && 'pr-11',
            className
          )}
          ref={ref}
          value={displayValue}
          onChange={handleChange}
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
      </div>
    );
  }
);

MaskedInput.displayName = 'MaskedInput';

export { MaskedInput };
