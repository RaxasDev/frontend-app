import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui';
import type { NavGroup } from './types';

interface SidebarNavGroupProps {
  group: NavGroup;
  groupId: string;
  collapsed: boolean;
  isExpanded: boolean;
  onToggleExpand: (groupId: string) => void;
}

/**
 * Componente para renderizar um grupo de navegação na sidebar.
 * Suporta grupos colapsáveis (expansíveis) e flyout menu quando sidebar está colapsada.
 */
export function SidebarNavGroup({
  group,
  groupId,
  collapsed,
  isExpanded,
  onToggleExpand,
}: SidebarNavGroupProps) {
  const navigate = useNavigate();
  const isCollapsibleGroup = group.collapsible === true;
  const GroupIcon = group.icon;

  return (
    <div className="sidebar-group">
      {/* Título do grupo */}
      {group.title &&
        !collapsed &&
        (isCollapsibleGroup ? (
          <button
            type="button"
            onClick={() => (group.onClick ? group.onClick() : onToggleExpand(groupId))}
            className="sidebar-group-title-collapsible"
          >
            {GroupIcon && <GroupIcon className="sidebar-item-icon" />}
            <span className="flex-1 text-left">{group.title}</span>
            {!group.onClick &&
              (isExpanded ? (
                <ChevronDown className="w-4 h-4 flex-shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 flex-shrink-0" />
              ))}
          </button>
        ) : (
          <span className="sidebar-group-title">{group.title}</span>
        ))}

      {/* Flyout menu quando sidebar está colapsada e grupo é collapsible */}
      {collapsed && isCollapsibleGroup && GroupIcon && (
        <div className="px-2">
          {group.onClick ? (
            <button
              type="button"
              onClick={group.onClick}
              className="sidebar-item sidebar-item-collapsed w-full"
              title={group.title}
            >
              <GroupIcon className="sidebar-item-icon" />
            </button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="sidebar-item sidebar-item-collapsed w-full"
                  title={group.title}
                >
                  <GroupIcon className="sidebar-item-icon" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start" className="min-w-48 bg-card border-border">
                <DropdownMenuLabel className="text-foreground">{group.title}</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border" />
                {group.items.map(item => (
                  <DropdownMenuItem
                    key={item.id}
                    onClick={() => {
                      if (item.disabled) return;
                      if (item.onClick) {
                        item.onClick();
                      } else {
                        navigate(item.path);
                      }
                    }}
                    disabled={item.disabled}
                    className="cursor-pointer text-muted-foreground hover:text-foreground hover:bg-muted focus:text-foreground focus:bg-muted"
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      {/* Itens expandíveis quando sidebar NÃO está colapsada */}
      {!collapsed && isCollapsibleGroup && !group.onClick && (
        <div
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            maxHeight: isExpanded ? `${group.items.length * 40 + 16}px` : '0px',
            opacity: isExpanded ? 1 : 0,
          }}
        >
          <ul className="sidebar-menu sidebar-menu-expanded mt-1">
            {group.items.map(item => (
              <li key={item.id}>
                {item.onClick ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={cn(
                      'sidebar-item w-full text-left',
                      item.disabled && 'sidebar-item-disabled'
                    )}
                    disabled={item.disabled}
                  >
                    <item.icon className="sidebar-item-icon" />
                    <span className="sidebar-item-label">{item.label}</span>
                  </button>
                ) : (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      cn(
                        'sidebar-item',
                        isActive && 'sidebar-item-active',
                        item.disabled && 'sidebar-item-disabled'
                      )
                    }
                    onClick={e => item.disabled && e.preventDefault()}
                  >
                    <item.icon className="sidebar-item-icon" />
                    <span className="sidebar-item-label">{item.label}</span>
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Grupos não colapsáveis - mostrar sempre */}
      {!isCollapsibleGroup && (
        <ul className="sidebar-menu">
          {group.items.map(item => (
            <li key={item.id}>
              {item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className={cn(
                    'sidebar-item w-full text-left',
                    item.disabled && 'sidebar-item-disabled',
                    collapsed && 'sidebar-item-collapsed'
                  )}
                  disabled={item.disabled}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="sidebar-item-icon" />
                  {!collapsed && <span className="sidebar-item-label">{item.label}</span>}
                </button>
              ) : (
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'sidebar-item',
                      isActive && 'sidebar-item-active',
                      item.disabled && 'sidebar-item-disabled',
                      collapsed && 'sidebar-item-collapsed'
                    )
                  }
                  onClick={e => item.disabled && e.preventDefault()}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="sidebar-item-icon" />
                  {!collapsed && <span className="sidebar-item-label">{item.label}</span>}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
