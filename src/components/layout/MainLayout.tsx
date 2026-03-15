import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { X } from 'lucide-react';
import { cn } from '@/utils';
import { useIsMobile, useMyLicenses } from '@/hooks';
import { useAuthStore } from '@/stores';
import { Sidebar } from './Sidebar';
import type { NavGroup } from './sidebar/types';
import { Header } from './Header';
import { NpsModal } from '@/components/common/NpsModal';

/**
 * Props do componente MainLayout.
 */
export interface MainLayoutProps {
  /** Grupos de navegação customizados */
  navGroups?: NavGroup[];
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Layout principal da aplicação do portal do cliente.
 * Inclui sidebar responsiva, header e área de conteúdo.
 * @param props - Propriedades do componente
 * @returns Componente React do layout principal
 */
export const MainLayout: React.FC<MainLayoutProps> = ({
  navGroups,
  className,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [npsModalOpen, setNpsModalOpen] = useState(false);
  const isMobile = useIsMobile();
  useMyLicenses();
  const { user } = useAuthStore();

  // Mostra o modal NPS quando necessário (uma vez por sessão)
  useEffect(() => {
    const needsNps = user?.needsNpsResponse === true;
    const dismissed = sessionStorage.getItem('npsModalDismissed');

    if (needsNps && !dismissed) {
      setNpsModalOpen(true);
    }
  }, [user]);

  // Fecha o menu mobile ao redimensionar para desktop
  useEffect(() => {
    if (!isMobile && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isMobile, mobileMenuOpen]);

  // Previne scroll do body quando menu mobile está aberto
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  /**
   * Alterna o menu mobile.
   */
  const toggleMobileMenu = (): void => {
    setMobileMenuOpen((prev) => !prev);
  };

  /**
   * Fecha o menu mobile.
   */
  const closeMobileMenu = (): void => {
    setMobileMenuOpen(false);
  };

  return (
    <div className={cn('main-layout', className)}>
      {/* Sidebar Desktop */}
      <div className="main-layout-sidebar">
        <Sidebar
          navGroups={navGroups}
          collapsed={sidebarCollapsed}
          onCollapsedChange={setSidebarCollapsed}
        />
      </div>

      {/* Overlay Mobile */}
      {mobileMenuOpen && (
        <div
          className="main-layout-overlay"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Mobile */}
      <div
        className={cn(
          'main-layout-mobile-sidebar',
          mobileMenuOpen && 'main-layout-mobile-sidebar-open'
        )}
      >
        <button
          type="button"
          onClick={closeMobileMenu}
          className="main-layout-mobile-close"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
        <Sidebar navGroups={navGroups} collapsed={false} />
      </div>

      {/* Área Principal */}
      <div
        className={cn(
          'main-layout-content',
          sidebarCollapsed && 'main-layout-content-expanded'
        )}
      >
        {/* Header */}
        <Header
          onMenuClick={toggleMobileMenu}
          showMenuButton={isMobile}
        />

        {/* Conteúdo */}
        <main className="main-layout-main">
          <Outlet />
        </main>
      </div>

      {/* Modal NPS trimestral */}
      <NpsModal
        open={npsModalOpen}
        onOpenChange={setNpsModalOpen}
      />
    </div>
  );
};

export default MainLayout;
