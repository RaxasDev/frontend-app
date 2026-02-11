import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils';
import { ChevronDown, Check, Search } from 'lucide-react';

/**
 * Interface para opção do select.
 */
export interface SelectOption {
  /** Valor da opção */
  value: string;
  /** Label exibido */
  label: string;
  /** Se a opção está desabilitada */
  disabled?: boolean;
}

/**
 * Props do componente Select.
 */
export interface SelectProps {
  /** ID do componente */
  id?: string;
  /** Opções do select */
  options: SelectOption[];
  /** Valor selecionado */
  value?: string;
  /** Callback quando valor muda */
  onChange?: (e: { target: { value: string } }) => void;
  /** Placeholder quando nenhum valor selecionado */
  placeholder?: string;
  /** Se está desabilitado */
  disabled?: boolean;
  /** Classes CSS adicionais */
  className?: string;
  /** Placeholder do campo de busca */
  searchPlaceholder?: string;
  /** Mensagem de erro para exibir abaixo do select */
  error?: string;
}

/**
 * Componente Select customizado com dropdown estilizado e busca.
 * Usa createPortal para evitar overflow em containers scrolláveis.
 */
const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      id,
      options,
      value,
      onChange,
      placeholder = 'Selecione...',
      disabled = false,
      className,
      searchPlaceholder = 'Buscar...',
      error,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [dropdownPosition, setDropdownPosition] = React.useState({ top: 0, left: 0, width: 0 });
    const containerRef = React.useRef<HTMLDivElement>(null);
    const triggerRef = React.useRef<HTMLDivElement | null>(null);
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    /**
     * Atualiza a posição do dropdown.
     */
    const updatePosition = React.useCallback(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.bottom + 4,
          left: rect.left,
          width: rect.width,
        });
      }
    }, []);

    /**
     * Atualiza a posição do dropdown quando abre e durante scroll/resize.
     */
    React.useEffect(() => {
      if (isOpen) {
        updatePosition();

        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);

        return () => {
          window.removeEventListener('scroll', updatePosition, true);
          window.removeEventListener('resize', updatePosition);
        };
      }
    }, [isOpen, updatePosition]);

    /**
     * Fecha o dropdown ao clicar fora.
     */
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        const isInsideContainer = containerRef.current?.contains(target);
        const isInsideDropdown = dropdownRef.current?.contains(target);

        if (!isInsideContainer && !isInsideDropdown) {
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
     * Seleciona uma opção.
     */
    const handleSelect = (optionValue: string) => {
      if (onChange) {
        onChange({ target: { value: optionValue } });
      }
      setIsOpen(false);
      setSearchTerm('');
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
     * Retorna a opção selecionada.
     */
    const selectedOption = options.find((opt) => opt.value === value);

    return (
      <div
        ref={containerRef}
        id={id}
        className={cn('relative w-full', className)}
      >
        {/* Campo de seleção */}
        <div
          ref={(node) => {
            triggerRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref && 'current' in ref) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (ref as any).current = node;
            }
          }}
          className={cn(
            'flex h-11 w-full items-center justify-between rounded-lg border border-border bg-input px-4 py-2 text-sm',
            'cursor-pointer transition-all duration-300',
            'focus-within:ring-2 focus-within:ring-ring focus-within:border-primary',
            disabled && 'cursor-not-allowed opacity-50',
            isOpen && 'ring-2 ring-ring border-primary',
            error && 'border-destructive focus-within:ring-destructive'
          )}
          onClick={handleToggle}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleToggle();
            }
          }}
        >
          <span className={cn(!selectedOption && 'text-muted-foreground')}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            className={cn(
              'w-4 h-4 text-muted-foreground transition-transform duration-200',
              isOpen && 'rotate-180'
            )}
          />
        </div>

        {/* Dropdown de opções - renderizado via portal */}
        {isOpen && !disabled && createPortal(
          <div
            ref={dropdownRef}
            className="fixed z-[9999] rounded-lg border border-border bg-card shadow-lg overflow-hidden"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }}
          >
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
                  const isSelected = option.value === value;
                  const isDisabled = option.disabled;

                  return (
                    <div
                      key={option.value}
                      className={cn(
                        'flex items-center justify-between px-3 py-2 cursor-pointer transition-colors',
                        'hover:bg-muted',
                        isSelected && 'bg-primary/10',
                        isDisabled && 'opacity-50 cursor-not-allowed'
                      )}
                      onClick={() => !isDisabled && handleSelect(option.value)}
                      role="option"
                      aria-selected={isSelected}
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
          </div>,
          document.body
        )}

        {/* Mensagem de erro */}
        {error && (
          <p className="text-xs text-destructive mt-1">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export { Select };
