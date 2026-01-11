/**
 * Interface para configuração de acesso de um dia específico.
 */
export interface DayAccessSchedule {
  /** Indica se o acesso é permitido neste dia */
  isAllowed: boolean;
  /** Horário inicial de acesso (formato HH:mm) */
  startTime?: string | null;
  /** Horário final de acesso (formato HH:mm) */
  endTime?: string | null;
}

/**
 * Interface para configuração completa de horários de acesso.
 */
export interface AccessSchedule {
  /** Configuração de acesso para domingo */
  sunday: DayAccessSchedule;
  /** Configuração de acesso para dias úteis (segunda a sexta) */
  weekdays: DayAccessSchedule;
  /** Configuração de acesso para sábado */
  saturday: DayAccessSchedule;
}

/**
 * Cria uma configuração padrão de horários de acesso.
 * @returns Configuração padrão com acesso permitido em todos os dias
 */
export const createDefaultAccessSchedule = (): AccessSchedule => ({
  sunday: {
    isAllowed: true,
    startTime: '00:00',
    endTime: '23:59',
  },
  weekdays: {
    isAllowed: true,
    startTime: '00:00',
    endTime: '23:59',
  },
  saturday: {
    isAllowed: true,
    startTime: '00:00',
    endTime: '23:59',
  },
});
