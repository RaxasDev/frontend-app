import type { LucideIcon } from 'lucide-react';

/**
 * Interface para item de navegação do menu.
 */
export interface NavItem {
  /** Identificador único */
  id: string;
  /** Rótulo exibido */
  label: string;
  /** Caminho da rota */
  path: string;
  /** Ícone do item */
  icon: LucideIcon;
  /** Se o item está desabilitado */
  disabled?: boolean;
  /** Callback customizado ao clicar (se fornecido, não usa navegação) */
  onClick?: () => void;
}

/**
 * Interface para grupo de navegação.
 */
export interface NavGroup {
  /** Identificador único do grupo */
  id?: string;
  /** Título do grupo */
  title?: string;
  /** Itens do grupo */
  items: NavItem[];
  /** Se o grupo pode ser expandido/recolhido */
  collapsible?: boolean;
  /** Ícone do grupo (usado quando collapsible) */
  icon?: LucideIcon;
  /** Callback ao clicar no grupo (quando definido, não expande — navega direto) */
  onClick?: () => void;
}

/**
 * Props do componente Sidebar.
 */
export interface SidebarProps {
  /** Grupos de navegação */
  navGroups?: NavGroup[];
  /** Se a sidebar está colapsada */
  collapsed?: boolean;
  /** Callback ao alternar collapse */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Classes CSS adicionais */
  className?: string;
}
