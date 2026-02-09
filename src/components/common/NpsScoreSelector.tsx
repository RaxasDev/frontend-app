import { cn } from '@/utils';

/**
 * Props do componente NpsScoreSelector.
 */
interface NpsScoreSelectorProps {
  /** Valor selecionado (0-10) ou null */
  value: number | null;
  /** Callback ao selecionar um score */
  onChange: (score: number) => void;
}

/**
 * Retorna a classe de cor do botao NPS baseado no score.
 * Detratores (0-6): vermelho, Neutros (7-8): amarelo, Promotores (9-10): verde.
 * @param score - Score NPS (0-10)
 * @param isSelected - Se o botao esta selecionado
 * @returns Classes CSS Tailwind para o botao
 */
function getScoreButtonClass(score: number, isSelected: boolean): string {
  if (score <= 6) {
    return isSelected
      ? 'bg-red-500 text-white border-red-500 dark:bg-red-600 dark:border-red-600'
      : 'border-red-300 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20';
  }
  if (score <= 8) {
    return isSelected
      ? 'bg-yellow-500 text-white border-yellow-500 dark:bg-yellow-600 dark:border-yellow-600'
      : 'border-yellow-300 text-yellow-600 hover:bg-yellow-50 dark:border-yellow-700 dark:text-yellow-400 dark:hover:bg-yellow-900/20';
  }
  return isSelected
    ? 'bg-green-500 text-white border-green-500 dark:bg-green-600 dark:border-green-600'
    : 'border-green-300 text-green-600 hover:bg-green-50 dark:border-green-700 dark:text-green-400 dark:hover:bg-green-900/20';
}

/**
 * Componente de selecao de score NPS.
 * Exibe 11 botoes numericos (0-10) com cores representando as categorias NPS.
 * @param props - Propriedades do componente
 * @returns Componente React do seletor de score NPS
 */
export const NpsScoreSelector: React.FC<NpsScoreSelectorProps> = ({ value, onChange }) => {
  const scores = Array.from({ length: 11 }, (_, i) => i);

  return (
    <div className="space-y-2">
      {/* Botoes de score */}
      <div className="flex gap-1.5 sm:gap-2 justify-center flex-wrap">
        {scores.map((score) => {
          const isSelected = value === score;
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              className={cn(
                'w-10 h-10 sm:w-11 sm:h-11 rounded-lg border-2 font-semibold text-sm',
                'transition-all duration-200 flex items-center justify-center',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                getScoreButtonClass(score, isSelected)
              )}
              aria-label={`Score ${score}`}
              aria-pressed={isSelected}
            >
              {score}
            </button>
          );
        })}
      </div>

      {/* Labels abaixo dos botoes */}
      <div className="flex justify-between px-1">
        <span className="text-xs text-muted-foreground">Nada provavel</span>
        <span className="text-xs text-muted-foreground">Muito provavel</span>
      </div>
    </div>
  );
};

export default NpsScoreSelector;
