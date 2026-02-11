import { useCallback } from 'react';
import { ncmsService, cestCodesService, unitsOfMeasureService } from '@/services/fiscal';
import { maskNCM } from '@/utils';
import type { SearchSelectResult } from '@/types/common';

/**
 * Hook que provê funções loadOptions para AsyncSelect dos campos de produto.
 * Mapeia o ID do SearchSelectItem para o CÓDIGO, pois o Product armazena código (string).
 * O label retornado pelo backend tem formato "CODE - Description".
 */
export function useProductSearchOptions() {
  /**
   * Extrai o código numérico do label no formato "CODE - Description".
   */
  const extractCode = (label: string): string => {
    const dashIndex = label.indexOf(' - ');
    const raw = dashIndex >= 0 ? label.substring(0, dashIndex).trim() : label.trim();
    return raw.replace(/\D/g, '');
  };

  /**
   * Busca NCMs para o dropdown.
   */
  const loadNcmOptions = useCallback(async (search: string, pageNumber: number = 1): Promise<SearchSelectResult> => {
    const result = await ncmsService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => {
        const code = extractCode(item.label);
        const dashIndex = item.label.indexOf(' - ');
        const description = dashIndex >= 0 ? item.label.substring(dashIndex + 3) : '';
        return {
          id: code,
          label: description ? `${maskNCM(code)} - ${description}` : maskNCM(code),
        };
      }),
    };
  }, []);

  /**
   * Busca códigos CEST para o dropdown.
   */
  const loadCestOptions = useCallback(async (search: string, pageNumber: number = 1): Promise<SearchSelectResult> => {
    const result = await cestCodesService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => ({
        id: extractCode(item.label),
        label: item.label,
      })),
    };
  }, []);

   /**
    * Busca unidades de medida para o dropdown.
    */
   const loadUnitOptions = useCallback(async (search: string, pageNumber: number = 1): Promise<SearchSelectResult> => {
     const result = await unitsOfMeasureService.searchSelect({ search, pageSize: 20, pageNumber });
     return {
       ...result,
       items: result.items.map(item => {
         const dashIndex = item.label.indexOf(' - ');
         const code = dashIndex >= 0 ? item.label.substring(0, dashIndex).trim() : item.label.trim();
         return { id: code, label: item.label };
       }),
     };
   }, []);

  return { loadNcmOptions, loadCestOptions, loadUnitOptions };
}
