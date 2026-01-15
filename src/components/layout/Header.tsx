import { useState, useEffect, useCallback } from 'react';
import { Menu, Search } from 'lucide-react';
import { cn } from '@/utils';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { NotificationBell } from '@/components/ui/NotificationBell';

/**
 * Props do componente Header.
 */
export interface HeaderProps {
  /** Título da página atual */
  title?: string;
  /** Subtítulo ou descrição */
  subtitle?: string;
  /** Callback ao clicar no botão de menu (mobile) */
  onMenuClick?: () => void;
  /** Se deve mostrar o botão de menu */
  showMenuButton?: boolean;
  /** Ações extras para o header (botões, etc.) */
  actions?: React.ReactNode;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Componente de cabeçalho do layout principal.
 * Exibe título da página, busca e ações.
 * @param props - Propriedades do componente
 * @returns Componente React do header
 */
export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onMenuClick,
  showMenuButton = true,
  actions,
  className,
}) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  /**
   * Abre o Command Palette.
   */
  const openCommandPalette = useCallback(() => {
    setIsCommandPaletteOpen(true);
  }, []);

  /**
   * Fecha o Command Palette.
   */
  const closeCommandPalette = useCallback(() => {
    setIsCommandPaletteOpen(false);
  }, []);

  /**
   * Listener global para atalho Ctrl+K.
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      // Ctrl+K ou Cmd+K (Mac)
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className={cn('header', className)}>
        <div className="header-left">
          {/* Botão de Menu (Mobile) */}
          {showMenuButton && (
            <button
              type="button"
              onClick={onMenuClick}
              className="header-menu-button"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Título */}
          {title && (
            <div className="header-title-container">
              <h1 className="header-title">{title}</h1>
              {subtitle && <p className="header-subtitle">{subtitle}</p>}
            </div>
          )}
        </div>

        <div className="header-right">
          {/* Botao de Busca (abre Command Palette) */}
          <button
            type="button"
            onClick={openCommandPalette}
            className="header-search-button"
            aria-label="Buscar menu (Ctrl+K)"
          >
            <Search className="header-search-button-icon" />
            <span className="header-search-button-text">Buscar...</span>
            <kbd className="header-search-button-kbd">Ctrl K</kbd>
          </button>

          {/* Notificações */}
          <NotificationBell />

          {/* Ações customizadas */}
          {actions}
        </div>
      </header>

      {/* Command Palette Modal - usa itens padrão internos */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={closeCommandPalette}
      />
    </>
  );
};

export default Header;
