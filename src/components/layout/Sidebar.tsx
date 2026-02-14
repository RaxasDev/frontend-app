import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  ChevronLeft,
  ChevronRight,
  LogOut,
  FileText,
  FolderOpen,
  ShieldCheck,
  Package,
  Sun,
  Moon,
  ChevronDown,
  User,
  Star,
  Bug,
  Receipt,
} from 'lucide-react';
import { cn } from '@/utils';
import { useAuthStore } from '@/stores';
import { useTheme } from '@/hooks/theme/useTheme';
import { ROUTES } from '@/config/routes';
import { authService } from '@/services/auth';
import { NpsModal } from '@/components/common/NpsModal';
import { BugReportModal } from '@/components/common/BugReportModal';
import { NpsType } from '@/types/feedback';
import { useModuleAccess, Module } from '@/hooks/license/useModuleAccess';
import { SidebarNavGroup } from './sidebar/SidebarNavGroup';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Avatar,
} from '@/components/ui';
import type { NavGroup, SidebarProps } from './sidebar/types';

/**
 * Componente de navegação lateral responsivo para o Portal do Cliente.
 * Suporta modo colapsado, itens de menu customizáveis e grupos expansíveis.
 * @param props - Propriedades do componente
 * @returns Componente React da sidebar
 */
export const Sidebar: React.FC<SidebarProps> = ({
  navGroups: customNavGroups,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  className,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [npsModalOpen, setNpsModalOpen] = useState(false);
  const [bugReportModalOpen, setBugReportModalOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const { user, clearAuth } = useAuthStore();
  const { isDark, setTheme } = useTheme();
  const navigate = useNavigate();
  const hasNFeModule = useModuleAccess(Module.NFE);

  const collapsed = controlledCollapsed ?? internalCollapsed;
  const setCollapsed = onCollapsedChange ?? setInternalCollapsed;

  /**
   * Navega para a rota de NF-e ou módulo não disponível conforme acesso.
   */
  const handleNFeNavigation = useCallback(() => {
    if (hasNFeModule) {
      navigate(ROUTES.NFE);
    } else {
      navigate(ROUTES.MODULE_NOT_AVAILABLE);
    }
  }, [hasNFeModule, navigate]);

  /**
   * Grupos de navegação padrão do Portal do Cliente.
   */
  const defaultNavGroups: NavGroup[] = [
    {
      id: 'main-menu',
      title: 'Menu',
      items: [
        { id: 'home', label: 'Home', path: ROUTES.HOME, icon: Home },
        { id: 'products', label: 'Produtos', path: ROUTES.PRODUCTS, icon: Package },
        { id: 'certificate', label: 'Certificado', path: ROUTES.CERTIFICATE, icon: ShieldCheck },
        { id: 'documents', label: 'Documentos', path: ROUTES.DOCUMENTS, icon: FolderOpen },
      ],
    },
    {
      id: 'nfe-menu',
      title: 'Notas Fiscais',
      collapsible: true,
      icon: Receipt,
      items: [
        {
          id: 'nfe-emit',
          label: 'Emitir NF-e',
          path: ROUTES.NFE,
          icon: FileText,
          onClick: hasNFeModule ? undefined : handleNFeNavigation,
        },
      ],
    },
  ];

  const navGroups = customNavGroups ?? defaultNavGroups;

  /**
   * Alterna o estado de collapse da sidebar.
   */
  const toggleCollapse = useCallback((): void => {
    setCollapsed(!collapsed);
  }, [collapsed, setCollapsed]);

  /**
   * Alterna o estado de expansão de um grupo colapsável.
   */
  const toggleGroupExpand = useCallback((groupId: string): void => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  }, []);

  /**
   * Verifica se um grupo está expandido.
   */
  const isGroupExpanded = useCallback(
    (groupId: string): boolean => {
      return expandedGroups.has(groupId);
    },
    [expandedGroups]
  );

  /**
   * Realiza o logout do usuário.
   * Chama o endpoint de logout para invalidar o refresh token no backend.
   */
  const handleLogout = useCallback(async (): Promise<void> => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      // Tenta invalidar o refresh token no backend
      await authService.logout();
    } catch {
      // Erro silencioso - logout no servidor pode falhar
    } finally {
      // Limpa os dados locais e redireciona
      clearAuth();
    }
  }, [isLoggingOut, clearAuth]);

  return (
    <aside
      className={cn('sidebar', collapsed && 'sidebar-collapsed', className)}
    >
      {/* Header da Sidebar */}
      <div className="sidebar-header">
        <div className={cn('sidebar-logo', collapsed && 'sidebar-logo-collapsed')}>
          {/* Container com posição relativa para sobreposição das imagens */}
          <div className="relative flex items-center justify-center">
            {/* Logo com texto - visível quando expandido */}
            <img
              src={isDark ? '/logo-with-text-white.png' : '/logo-with-text.png'}
              alt="Logo"
              className={cn(
                'h-12 w-auto object-contain transition-all duration-300',
                collapsed ? 'opacity-0 scale-75 absolute' : 'opacity-100 scale-100'
              )}
            />
            {/* Favicon - visível quando colapsado */}
            <img
              src="/favicon.png"
              alt="Logo"
              className={cn(
                'w-8 h-12 object-contain transition-all duration-300',
                collapsed ? 'opacity-100 scale-100' : 'opacity-0 scale-75 absolute'
              )}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={toggleCollapse}
          className="sidebar-toggle"
          aria-label={collapsed ? 'Expandir menu' : 'Colapsar menu'}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navegação */}
      <nav className="sidebar-nav">
        {navGroups.map((group, groupIndex) => {
          const groupId = group.id || `group-${groupIndex}`;
          return (
            <SidebarNavGroup
              key={groupId}
              group={group}
              groupId={groupId}
              collapsed={collapsed}
              isExpanded={isGroupExpanded(groupId)}
              onToggleExpand={toggleGroupExpand}
            />
          );
        })}
      </nav>

      {/* Footer da Sidebar */}
      <div className="sidebar-footer">
        {/* Menu do usuário com dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                'sidebar-user w-full cursor-pointer',
                collapsed && 'sidebar-user-collapsed'
              )}
              title={collapsed ? user?.name : undefined}
            >
              <Avatar
                variant="rounded"
                size="sm"
                src={user?.photoUrl}
                alt={user?.name || 'Usuário'}
                initials={user?.name?.charAt(0).toUpperCase()}
              />
              {!collapsed && (
                <>
                  <div className="sidebar-user-info flex-1 text-left">
                    <span className="sidebar-user-name">{user?.name || 'Usuário'}</span>
                    <span className="sidebar-user-email">{user?.email || ''}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="font-medium">{user?.name || 'Usuário'}</span>
                <span className="text-xs text-muted-foreground">{user?.email || ''}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate(ROUTES.PROFILE)}
              className="cursor-pointer"
            >
              <User className="w-4 h-4 mr-2" />
              Perfil
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => isDark ? setTheme('light') : setTheme('dark')}
              className="cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 mr-2" />
                  Tema Claro
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 mr-2" />
                  Tema Escuro
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setNpsModalOpen(true)}
              className="cursor-pointer"
            >
              <Star className="w-4 h-4 mr-2" />
              Faca uma avaliacao
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setBugReportModalOpen(true)}
              className="cursor-pointer"
            >
              <Bug className="w-4 h-4 mr-2" />
              Reportar Bug
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className={cn('w-4 h-4 mr-2', isLoggingOut && 'animate-pulse')} />
              {isLoggingOut ? 'Saindo...' : 'Sair'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Modal NPS Voluntario */}
      <NpsModal
        open={npsModalOpen}
        onOpenChange={setNpsModalOpen}
        type={NpsType.Voluntary}
      />

      {/* Modal Bug Report */}
      <BugReportModal
        open={bugReportModalOpen}
        onOpenChange={setBugReportModalOpen}
      />
    </aside>
  );
};

export default Sidebar;
