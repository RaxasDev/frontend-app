import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

/**
 * Variantes de estilo para o componente Avatar.
 */
const avatarVariants = cva(
  'avatar',
  {
    variants: {
      size: {
        xs: 'avatar-xs',
        sm: 'avatar-sm',
        md: 'avatar-md',
        lg: 'avatar-lg',
        xl: 'avatar-xl',
      },
      variant: {
        circle: 'avatar-circle',
        rounded: 'avatar-rounded',
        square: 'avatar-square',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'circle',
    },
  }
);

/**
 * Props do componente Avatar.
 */
export interface AvatarProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof avatarVariants> {
  /** URL da imagem */
  src?: string;
  /** Texto alternativo da imagem */
  alt?: string;
  /** Iniciais a exibir quando não há imagem */
  initials?: string;
  /** Cor de fundo para as iniciais */
  color?: string;
}

/**
 * Gera uma cor baseada em uma string.
 * @param str - String para gerar a cor
 * @returns Cor em formato HSL
 */
const stringToColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = hash % 360;
  return `hsl(${hue}, 60%, 45%)`;
};

/**
 * Extrai iniciais de um nome.
 * @param name - Nome completo
 * @returns Iniciais (máximo 2 caracteres)
 */
const getInitials = (name: string): string => {
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Componente Avatar para exibir foto ou iniciais do usuário.
 * @param props - Propriedades do componente
 * @returns Componente React do avatar
 */
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, size, variant, src, alt, initials, color, style, ...props }, ref) => {
    const displayInitials = initials || (alt ? getInitials(alt) : '?');
    const bgColor = color || (alt ? stringToColor(alt) : 'hsl(var(--muted))');

    return (
      <div
        ref={ref}
        className={cn(avatarVariants({ size, variant }), className)}
        style={{ backgroundColor: !src ? bgColor : undefined, ...style }}
        {...props}
      >
        {src ? (
          <img src={src} alt={alt || 'Avatar'} className="avatar-image" />
        ) : (
          <span className="avatar-initials">{displayInitials}</span>
        )}
      </div>
    );
  }
);
Avatar.displayName = 'Avatar';

export { avatarVariants };
