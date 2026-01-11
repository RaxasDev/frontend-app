import * as React from 'react';
import { cn } from '@/utils';
import { X, Check, ChevronDown, Search } from 'lucide-react';
import { Badge } from './Badge';

/**
 * Interface para opção do multi-select.
 */
export interface MultiSelectOption {
  /** Valor da opção */
  value: string;
  /** Label exibido */
  label: string;
}

/**
 * Props do componente MultiSelect.
 */
export interface MultiSelectProps {
  /** Opções disponíveis */
  options: MultiSelectOption[];
  /** Valores selecionados */
  value: string[];
  /** Callback quando valores mudam */
  onChange: (values: string[]) => void;
  /** Placeholder */
  placeholder?: string;
  /** Se está desabilitado */
  disabled?: boolean;
  /** Classes CSS adicionais */
  className?: string;
  /** Placeholder do campo de busca */
  searchPlaceholder?: string;
}

/**
 * Componente MultiSelect para seleção múltipla.
 * Exibe badges para itens selecionados, dropdown com busca para adicionar.
 */
const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Selecione...',
  disabled = false,
  className,
  searchPlaceholder = 'Buscar...',
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  /**
   * Fecha o dropdown ao clicar fora.
   */
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * Foca no input de busca quando o dropdown abre.
   */
  React.useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  /**
   * Fecha o dropdown ao pressionar Escape.
   */
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  /**
   * Filtra as opções com base no termo de busca.
   */
  const filteredOptions = React.useMemo(() => {
    if (!searchTerm.trim()) {
      return options;
    }
    const lowerSearch = searchTerm.toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(lowerSearch));
  }, [options, searchTerm]);

  /**
   * Adiciona ou remove um item da seleção.
   */
  const toggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  /**
   * Remove um item da seleção.
   */
  const removeOption = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(value.filter((v) => v !== optionValue));
  };

  /**
   * Toggle do dropdown.
   */
  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (isOpen) {
        setSearchTerm('');
      }
    }
  };

  /**
   * Retorna as opções selecionadas.
   */
  const selectedOptions = options.filter((opt) => value.includes(opt.value));

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {/* Campo de seleção */}
      <div
        className={cn(
          'flex min-h-11 w-full items-center justify-between rounded-lg border border-border bg-input px-3 py-2 text-sm',
          'cursor-pointer transition-all duration-300',
          'focus-within:ring-2 focus-within:ring-ring focus-within:border-primary',
          disabled && 'cursor-not-allowed opacity-50',
          isOpen && 'ring-2 ring-ring border-primary'
        )}
        onClick={handleToggle}
      >
        <div className="flex flex-wrap gap-1 flex-1">
          {selectedOptions.length > 0 ? (
            selectedOptions.map((opt) => (
              <Badge key={opt.value} variant="secondary" className="flex items-center gap-1 text-xs">
                {opt.label}
                <button
                  type="button"
                  onClick={(e) => removeOption(opt.value, e)}
                  className="ml-1 hover:text-destructive transition-colors"
                  disabled={disabled}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-muted-foreground transition-transform duration-200 ml-2 flex-shrink-0',
            isOpen && 'rotate-180'
          )}
        />
      </div>

      {/* Dropdown de opções */}
      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-card shadow-lg overflow-hidden">
          {/* Campo de busca */}
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                className={cn(
                  'w-full h-9 pl-9 pr-3 rounded-md border border-border bg-input text-sm',
                  'placeholder:text-muted-foreground',
                  'focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary',
                  'transition-all duration-200'
                )}
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Lista de opções */}
          <div className="max-h-60 overflow-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = value.includes(option.value);
                return (
                  <div
                    key={option.value}
                    className={cn(
                      'flex items-center justify-between px-3 py-2 cursor-pointer transition-colors',
                      'hover:bg-muted',
                      isSelected && 'bg-primary/10'
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOption(option.value);
                    }}
                  >
                    <span className="text-sm text-foreground">{option.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-primary" />}
                  </div>
                );
              })
            ) : (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                Nenhuma opção encontrada
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export { MultiSelect };
