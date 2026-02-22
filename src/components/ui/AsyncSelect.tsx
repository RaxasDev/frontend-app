import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils';
import { ChevronDown, Check, Search, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks';
import type { SearchSelectItem, SearchSelectResult, SearchSelectParams } from '@/types';

/**
 * Props do componente AsyncSelect.
 */
export interface AsyncSelectProps {
  /** ID do componente */
  id?: string;
  /** Função para buscar opções no servidor (com paginação opcional) */
  loadOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  /** Valor selecionado (id) */
  value?: string;
  /** Callback quando valor muda */
  onChange?: (value: string | null, item: SearchSelectItem | null) => void;
  /** Placeholder quando nenhum valor selecionado */
  placeholder?: string;
  /** Se está desabilitado */
  disabled?: boolean;
  /** Classes CSS adicionais */
  className?: string;
  /** Placeholder do campo de busca */
  searchPlaceholder?: string;
  /** Delay em ms para debounce da busca */
  debounceMs?: number;
  /** Opção inicial pré-carregada (para edição) */
  initialOption?: SearchSelectItem;
}

/**
 * Componente AsyncSelect com busca server-side e infinite scroll.
 * Carrega opções do servidor conforme o usuário digita.
 * Ao rolar até o final da lista, carrega mais itens automaticamente.
 */
const AsyncSelect = React.forwardRef<HTMLDivElement, AsyncSelectProps>(
  (
    {
      id,
      loadOptions,
      value,
      onChange,
      placeholder = 'Selecione...',
      disabled = false,
      className,
      searchPlaceholder = 'Buscar...',
      debounceMs = 300,
      initialOption,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [options, setOptions] = React.useState<SearchSelectItem[]>([]);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isLoadingMore, setIsLoadingMore] = React.useState(false);
    const [hasMore, setHasMore] = React.useState(false);
    const [currentPage, setCurrentPage] = React.useState(1);
    const [selectedOption, setSelectedOption] = React.useState<SearchSelectItem | null>(
      initialOption || null
    );
    const [dropdownPosition, setDropdownPosition] = React.useState({ top: 0, left: 0, width: 0 });
    const containerRef = React.useRef<HTMLDivElement>(null);
    const triggerRef = React.useRef<HTMLDivElement | null>(null);
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const listRef = React.useRef<HTMLDivElement>(null);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    const debouncedSearch = useDebounce(searchTerm, debounceMs);

    /**
     * Atualiza opção selecionada quando initialOption muda.
     */
    React.useEffect(() => {
      if (initialOption) {
        setSelectedOption(initialOption);
      }
    }, [initialOption]);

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
     * Reset de paginação quando o termo de busca muda.
     */
    React.useEffect(() => {
      setCurrentPage(1);
      setOptions([]);
      setHasMore(false);
    }, [debouncedSearch]);

    /**
     * Carrega opções quando dropdown abre, busca muda ou página muda.
     */
    React.useEffect(() => {
      if (!isOpen) return;

      let cancelled = false;

      const fetchOptions = async () => {
        if (currentPage === 1) {
          setIsLoading(true);
        } else {
          setIsLoadingMore(true);
        }

        try {
          const result = await loadOptions({ search: debouncedSearch, pageNumber: currentPage });
          if (cancelled) return;

          if (currentPage === 1) {
            setOptions(result.items);
          } else {
            setOptions(prev => [...prev, ...result.items]);
          }
          setHasMore(result.hasMore);
        } catch {
          if (!cancelled && currentPage === 1) {
            setOptions([]);
          }
        } finally {
          if (!cancelled) {
            setIsLoading(false);
            setIsLoadingMore(false);
          }
        }
      };

      fetchOptions();

      return () => { cancelled = true; };
    }, [isOpen, debouncedSearch, currentPage, loadOptions]);

    /**
     * Handler de scroll para infinite scroll.
     */
    const handleScroll = React.useCallback((e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if (scrollHeight - scrollTop - clientHeight < 50 && hasMore && !isLoadingMore && !isLoading) {
        setCurrentPage(prev => prev + 1);
      }
    }, [hasMore, isLoadingMore, isLoading]);

    /**
     * Seleciona uma opção.
     */
    const handleSelect = (item: SearchSelectItem) => {
      setSelectedOption(item);
      if (onChange) {
        onChange(item.id, item);
      }
      setIsOpen(false);
      setSearchTerm('');
    };

    /**
     * Toggle do dropdown.
     */
    const handleToggle = () => {
      if (!disabled) {
        if (!isOpen) {
          setCurrentPage(1);
          setOptions([]);
          setHasMore(false);
        }
        setIsOpen(!isOpen);
        if (isOpen) {
          setSearchTerm('');
        }
      }
    };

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
            isOpen && 'ring-2 ring-ring border-primary'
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
          <span className={cn('truncate flex-1 min-w-0', !selectedOption && 'text-muted-foreground')}>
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

            {/* Lista de opções com infinite scroll */}
            <div ref={listRef} className="max-h-60 overflow-auto" onScroll={handleScroll}>
              {isLoading ? (
                <div className="flex items-center justify-center px-3 py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  <span className="ml-2 text-sm text-muted-foreground">Carregando...</span>
                </div>
              ) : options.length > 0 ? (
                <>
                  {options.map((option) => {
                    const isSelected = option.id === value;

                    return (
                      <div
                        key={option.id}
                        className={cn(
                          'flex items-center justify-between px-3 py-2 cursor-pointer transition-colors',
                          'hover:bg-muted',
                          isSelected && 'bg-primary/10'
                        )}
                        onClick={() => handleSelect(option)}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <span className="text-sm text-foreground truncate flex-1 min-w-0">{option.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
                      </div>
                    );
                  })}
                  {isLoadingMore && (
                    <div className="flex items-center justify-center px-3 py-2">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </>
              ) : (
                <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                  Nenhuma opção encontrada
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
      </div>
    );
  }
);

AsyncSelect.displayName = 'AsyncSelect';

export { AsyncSelect };
