import * as React from 'react';
import { cn } from '@/utils';
import { X, Check, ChevronDown, Search, Loader2 } from 'lucide-react';
import { Badge } from './Badge';
import { useDebounce } from '@/hooks';
import type { SearchSelectItem, SearchSelectResult } from '@/types';

/**
 * Props do componente AsyncMultiSelect.
 */
export interface AsyncMultiSelectProps {
  /** Função para buscar opções no servidor */
  loadOptions: (search: string) => Promise<SearchSelectResult>;
  /** Valores selecionados (ids) */
  value: string[];
  /** Callback quando valores mudam */
  onChange: (values: string[], items: SearchSelectItem[]) => void;
  /** Placeholder */
  placeholder?: string;
  /** Se está desabilitado */
  disabled?: boolean;
  /** Classes CSS adicionais */
  className?: string;
  /** Placeholder do campo de busca */
  searchPlaceholder?: string;
  /** Delay em ms para debounce da busca */
  debounceMs?: number;
  /** Opções iniciais pré-carregadas (para edição) */
  initialOptions?: SearchSelectItem[];
}

/**
 * Componente AsyncMultiSelect com busca server-side.
 * Carrega opções do servidor conforme o usuário digita.
 */
const AsyncMultiSelect: React.FC<AsyncMultiSelectProps> = ({
  loadOptions,
  value,
  onChange,
  placeholder = 'Selecione...',
  disabled = false,
  className,
  searchPlaceholder = 'Buscar...',
  debounceMs = 300,
  initialOptions = [],
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [options, setOptions] = React.useState<SearchSelectItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedItems, setSelectedItems] = React.useState<SearchSelectItem[]>(initialOptions);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const debouncedSearch = useDebounce(searchTerm, debounceMs);

  /**
   * Atualiza itens selecionados quando initialOptions muda.
   */
  React.useEffect(() => {
    if (initialOptions.length > 0) {
      setSelectedItems(initialOptions);
    }
  }, [initialOptions]);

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
   * Carrega opções quando dropdown abre ou termo de busca muda.
   */
  React.useEffect(() => {
    if (!isOpen) return;

    const fetchOptions = async () => {
      setIsLoading(true);
      try {
        const result = await loadOptions(debouncedSearch);
        setOptions(result.items);
      } catch (error) {
        console.error('Erro ao carregar opções:', error);
        setOptions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOptions();
  }, [isOpen, debouncedSearch, loadOptions]);

  /**
   * Adiciona ou remove um item da seleção.
   */
  const toggleOption = (item: SearchSelectItem) => {
    let newSelectedItems: SearchSelectItem[];
    let newValues: string[];

    if (value.includes(item.id)) {
      newSelectedItems = selectedItems.filter((i) => i.id !== item.id);
      newValues = value.filter((v) => v !== item.id);
    } else {
      newSelectedItems = [...selectedItems, item];
      newValues = [...value, item.id];
    }

    setSelectedItems(newSelectedItems);
    onChange(newValues, newSelectedItems);
  };

  /**
   * Remove um item da seleção.
   */
  const removeOption = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSelectedItems = selectedItems.filter((i) => i.id !== itemId);
    const newValues = value.filter((v) => v !== itemId);
    setSelectedItems(newSelectedItems);
    onChange(newValues, newSelectedItems);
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
          {selectedItems.length > 0 ? (
            selectedItems.map((item) => (
              <Badge key={item.id} variant="secondary" className="flex items-center gap-1 text-xs">
                {item.label}
                <button
                  type="button"
                  onClick={(e) => removeOption(item.id, e)}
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
            {isLoading ? (
              <div className="flex items-center justify-center px-3 py-4">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">Carregando...</span>
              </div>
            ) : options.length > 0 ? (
              options.map((option) => {
                const isSelected = value.includes(option.id);
                return (
                  <div
                    key={option.id}
                    className={cn(
                      'flex items-center justify-between px-3 py-2 cursor-pointer transition-colors',
                      'hover:bg-muted',
                      isSelected && 'bg-primary/10'
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOption(option);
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

export { AsyncMultiSelect };
