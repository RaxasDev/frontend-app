import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils';

/**
 * Props do componente NpsScoreSelector.
 */
interface NpsScoreSelectorProps {
  /** Valor selecionado (score NPS: 1-10) ou null */
  value: number | null;
  /** Callback ao selecionar um score */
  onChange: (score: number) => void;
}

/**
 * Componente de selecao de score NPS com 10 estrelas.
 * Cada estrela equivale a 1 ponto NPS (1-10).
 * @param props - Propriedades do componente
 * @returns Componente React do seletor de score NPS
 */
export const NpsScoreSelector: React.FC<NpsScoreSelectorProps> = ({ value, onChange }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const stars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  /** Estrela selecionada (1-10) ou 0 se nenhuma */
  const selectedStar = value ?? 0;

  /** Indice visual ativo (hover tem prioridade sobre selecao) */
  const activeIndex = hoverIndex ?? selectedStar;

  return (
    <div className="space-y-2 pt-2">
      <div className="flex gap-0.5 justify-center">
        {stars.map((star) => {
          const isFilled = star <= activeIndex;
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              onMouseEnter={() => setHoverIndex(star)}
              onMouseLeave={() => setHoverIndex(null)}
              className={cn(
                'p-0.5 rounded transition-all duration-200',
                'focus:outline-none focus:ring-1 focus:ring-ring',
                'hover:scale-110'
              )}
              aria-label={`${star} estrela${star > 1 ? 's' : ''}`}
              aria-pressed={star <= selectedStar}
            >
              <Star
                className={cn(
                  'w-5 h-5 sm:w-6 sm:h-6 transition-colors duration-200',
                  isFilled
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'fill-transparent text-muted-foreground/40'
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Labels */}
      <div className="flex justify-between px-1">
        <span className="text-xs text-muted-foreground">Ruim</span>
        <span className="text-xs text-muted-foreground">Excelente</span>
      </div>
    </div>
  );
};

export default NpsScoreSelector;
