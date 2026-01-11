/**
 * Utilitários para formatação de datas.
 * Lida com diferentes formatos de data que podem vir do backend.
 */
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/pt-br';

// Configura dayjs com plugin de tempo relativo e locale pt-br
dayjs.extend(relativeTime);
dayjs.locale('pt-br');

/**
 * Converte uma string de data para um objeto Date válido.
 * Suporta múltiplos formatos de data.
 * @param dateValue - String ou Date a ser convertida
 * @returns Date válida ou null se inválida
 */
export const parseDate = (dateValue: string | Date | null | undefined): Date | null => {
  if (!dateValue) return null;

  // Se já é um Date válido
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime()) ? null : dateValue;
  }

  // Tenta parse direto (ISO 8601)
  let date = new Date(dateValue);
  if (!isNaN(date.getTime())) {
    return date;
  }

  // Tenta formato brasileiro DD/MM/YYYY HH:mm:ss
  const brDateTimeMatch = dateValue.match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2}):(\d{2})$/);
  if (brDateTimeMatch) {
    const [, day, month, year, hours, minutes, seconds] = brDateTimeMatch;
    date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hours),
      parseInt(minutes),
      parseInt(seconds)
    );
    if (!isNaN(date.getTime())) return date;
  }

  // Tenta formato brasileiro DD/MM/YYYY
  const brDateMatch = dateValue.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brDateMatch) {
    const [, day, month, year] = brDateMatch;
    date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (!isNaN(date.getTime())) return date;
  }

  // Tenta formato YYYY-MM-DD HH:mm:ss (sem T)
  const sqlDateTimeMatch = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})$/);
  if (sqlDateTimeMatch) {
    const [, year, month, day, hours, minutes, seconds] = sqlDateTimeMatch;
    date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hours),
      parseInt(minutes),
      parseInt(seconds)
    );
    if (!isNaN(date.getTime())) return date;
  }

  // Tenta formato .NET com /Date(timestamp)/
  const dotNetMatch = dateValue.match(/\/Date\((\d+)([+-]\d{4})?\)\//);
  if (dotNetMatch) {
    date = new Date(parseInt(dotNetMatch[1]));
    if (!isNaN(date.getTime())) return date;
  }

  return null;
};

/**
 * Formata uma data para exibição no formato brasileiro curto.
 * @param dateValue - Data a ser formatada
 * @param fallback - Valor a retornar se a data for inválida
 * @returns Data formatada ou fallback
 */
export const formatDate = (
  dateValue: string | Date | null | undefined,
  fallback: string = '-'
): string => {
  const date = parseDate(dateValue);
  if (!date) return fallback;

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

/**
 * Formata uma data para exibição no formato brasileiro com hora.
 * @param dateValue - Data a ser formatada
 * @param fallback - Valor a retornar se a data for inválida
 * @returns Data formatada ou fallback
 */
export const formatDateTime = (
  dateValue: string | Date | null | undefined,
  fallback: string = '-'
): string => {
  const date = parseDate(dateValue);
  if (!date) return fallback;

  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Formata uma data para exibição relativa (ex: "há 2 dias").
 * Utiliza dayjs para cálculos precisos considerando meses com diferentes dias
 * e anos bissextos.
 * @param dateValue - Data a ser formatada
 * @param fallback - Valor a retornar se a data for inválida
 * @returns Data formatada relativamente ou fallback
 */
export const formatRelativeDate = (
  dateValue: string | Date | null | undefined,
  fallback: string = '-'
): string => {
  const date = parseDate(dateValue);
  if (!date) return fallback;

  const dayjsDate = dayjs(date);
  const now = dayjs();
  const diffSeconds = now.diff(dayjsDate, 'second');

  // Para intervalos muito curtos, retorna "agora mesmo"
  if (diffSeconds < 60) return 'agora mesmo';

  // Usa o fromNow do dayjs para cálculos precisos
  return dayjsDate.fromNow();
};
