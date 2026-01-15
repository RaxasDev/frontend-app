import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Home,
  FileText,
  FolderOpen,
  LogOut,
  User,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/utils';
import { ROUTES } from '@/config/routes';
import { useAuthStore } from '@/stores';

/**
 * Tipo de ação do comando.
 */
type CommandAction = 'navigate' | 'action';

/**
 * Interface para item de comando/menu.
 */
export interface CommandItem {
  /** Identificador único */
  id: string;
  /** Rótulo exibido */
  label: string;
  /** Caminho da rota (para navegação) */
  path?: string;
  /** Função a executar (para ações) */
  action?: () => void;
  /** Tipo de ação */
  type: CommandAction;
  /** Ícone do item */
  icon: LucideIcon;
  /** Palavras-chave para busca */
  keywords?: string[];
  /** Grupo do item */
  group?: string;
  /** Se o item está desabilitado */
  disabled?: boolean;
}

/**
 * Props do componente CommandPalette.
 */
export interface CommandPaletteProps {
  /** Se o modal está aberto */
  isOpen: boolean;
  /** Callback para fechar o modal */
  onClose: () => void;
  /** Itens de comando customizados */
  items?: CommandItem[];
  /** Placeholder do campo de busca */
  placeholder?: string;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Cria os itens de comando para o portal do cliente.
 * @param logout - Função de logout
 * @returns Lista de itens de comando
 */
const createDefaultItems = (logout: () => void): CommandItem[] => [
  // === MENU (Navegação) ===
  {
    id: 'home',
    label: 'Home',
    path: ROUTES.HOME,
    type: 'navigate',
    icon: Home,
    keywords: ['início', 'principal', 'dashboard', 'painel'],
    group: 'Menu',
  },
  {
    id: 'nfe',
    label: 'Emitir NF-e',
    path: ROUTES.NFE,
    type: 'navigate',
    icon: FileText,
    keywords: ['nota fiscal', 'emissão', 'nfe', 'fiscal'],
    group: 'Menu',
  },
  {
    id: 'documents',
    label: 'Documentos',
    path: ROUTES.DOCUMENTS,
    type: 'navigate',
    icon: FolderOpen,
    keywords: ['arquivos', 'pastas', 'storage', 'armazenamento'],
    group: 'Menu',
  },

  // === SISTEMA ===
  {
    id: 'my-profile',
    label: 'Meu Perfil',
    path: '/profile',
    type: 'navigate',
    icon: User,
    keywords: ['minha conta', 'meus dados', 'conta'],
    group: 'Sistema',
    disabled: true,
  },
  {
    id: 'logout',
    label: 'Sair',
    type: 'action',
    action: logout,
    icon: LogOut,
    keywords: ['logout', 'deslogar', 'encerrar sessão', 'desconectar'],
    group: 'Sistema',
  },
];

/**
 * Ordem dos grupos para exibição.
 */
const GROUP_ORDER = ['Menu', 'Sistema'];

/**
 * Componente de paleta de comandos (Command Palette).
 * Modal de busca rápida para navegação entre menus e execução de ações.
 * Ativado com Ctrl+K ou clicando no campo de busca.
 * @param props - Propriedades do componente
 * @returns Componente React do modal de busca
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  items,
  placeholder = 'O que você deseja fazer?',
  className,
}) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();

  /**
   * Função de logout.
   */
  const handleLogout = useCallback(() => {
    clearAuth();
    navigate('/login');
  }, [clearAuth, navigate]);

  /**
   * Itens padrão com ações configuradas.
   */
  const defaultItems = useMemo(
    () => createDefaultItems(handleLogout),
    [handleLogout]
  );

  /**
   * Itens a serem usados (customizados ou padrão).
   */
  const commandItems = items ?? defaultItems;

  /**
   * Filtra os itens baseado no termo de busca.
   */
  const filteredItems = useMemo(() => {
    if (!search.trim()) return commandItems;

    const term = search.toLowerCase().trim();
    const normalizedTerm = term.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    return commandItems.filter((item) => {
      const normalizedLabel = item.label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const labelMatch = normalizedLabel.includes(normalizedTerm);

      const keywordMatch = item.keywords?.some((kw) => {
        const normalizedKw = kw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return normalizedKw.includes(normalizedTerm);
      });

      const normalizedGroup = item.group?.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const groupMatch = normalizedGroup?.includes(normalizedTerm);

      return labelMatch || keywordMatch || groupMatch;
    });
  }, [commandItems, search]);

  /**
   * Agrupa os itens filtrados por grupo, respeitando a ordem definida.
   */
  const groupedItems = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};

    GROUP_ORDER.forEach((group) => {
      groups[group] = [];
    });

    filteredItems.forEach((item) => {
      const group = item.group || 'Outros';
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
    });

    const nonEmptyGroups: Record<string, CommandItem[]> = {};
    Object.entries(groups).forEach(([key, value]) => {
      if (value.length > 0) {
        nonEmptyGroups[key] = value;
      }
    });

    return nonEmptyGroups;
  }, [filteredItems]);

  /**
   * Lista plana de itens para navegação por teclado.
   */
  const flatItems = useMemo(() => {
    return Object.values(groupedItems).flat();
  }, [groupedItems]);

  /**
   * Reseta o estado ao abrir/fechar.
   */
  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  /**
   * Garante que o índice selecionado está dentro dos limites.
   */
  useEffect(() => {
    if (selectedIndex >= flatItems.length) {
      setSelectedIndex(Math.max(0, flatItems.length - 1));
    }
  }, [flatItems.length, selectedIndex]);

  /**
   * Rola o item selecionado para a visão.
   */
  useEffect(() => {
    const selectedElement = listRef.current?.querySelector(
      `[data-index="${selectedIndex}"]`
    );
    selectedElement?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  /**
   * Executa a ação do item selecionado.
   */
  const handleSelect = useCallback(
    (item: CommandItem) => {
      if (item.disabled) return;

      onClose();

      // Pequeno delay para garantir que o modal fechou antes de navegar/executar
      setTimeout(() => {
        if (item.type === 'action' && item.action) {
          item.action();
        } else if (item.type === 'navigate' && item.path) {
          navigate(item.path);
        }
      }, 10);
    },
    [navigate, onClose]
  );

  /**
   * Manipula eventos de teclado.
   */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < flatItems.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : flatItems.length - 1
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (flatItems[selectedIndex]) {
            handleSelect(flatItems[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [flatItems, selectedIndex, handleSelect, onClose]
  );

  /**
   * Fecha ao clicar no overlay.
   */
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  if (!isOpen) return null;

  let globalIndex = 0;

  return (
    <div
      className={cn('command-palette-overlay', className)}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label="Paleta de comandos"
    >
      <div className="command-palette">
        {/* Header com campo de busca */}
        <div className="command-palette-header">
          <Search className="command-palette-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="command-palette-input"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={onClose}
            className="command-palette-close"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lista de resultados */}
        <div ref={listRef} className="command-palette-list">
          {flatItems.length === 0 ? (
            <div className="command-palette-empty">
              Nenhum resultado encontrado
            </div>
          ) : (
            Object.entries(groupedItems).map(([group, groupItems]) => (
              <div key={group} className="command-palette-group">
                <div className="command-palette-group-title">{group}</div>
                {groupItems.map((item) => {
                  const currentIndex = globalIndex++;
                  const isSelected = currentIndex === selectedIndex;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-index={currentIndex}
                      onClick={() => handleSelect(item)}
                      disabled={item.disabled}
                      className={cn(
                        'command-palette-item',
                        isSelected && 'command-palette-item-selected',
                        item.disabled && 'command-palette-item-disabled'
                      )}
                    >
                      <item.icon className="command-palette-item-icon" />
                      <span className="command-palette-item-label">
                        {item.label}
                      </span>
                      {item.disabled && (
                        <span className="command-palette-item-badge">
                          Em breve
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer com atalhos */}
        <div className="command-palette-footer">
          <div className="command-palette-shortcut">
            <kbd>↑↓</kbd>
            <span>Navegar</span>
          </div>
          <div className="command-palette-shortcut">
            <kbd>Enter</kbd>
            <span>Selecionar</span>
          </div>
          <div className="command-palette-shortcut">
            <kbd>Esc</kbd>
            <span>Fechar</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
