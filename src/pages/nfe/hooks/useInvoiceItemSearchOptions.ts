import { useCallback } from 'react';
import {
  ncmsService,
  cfopsService,
  unitsOfMeasureService,
  merchandiseOriginsService,
  cestCodesService,
} from '@/services/fiscal';
import { maskNCM } from '@/utils';
import type { SearchSelectResult, SearchSelectParams } from '@/types/common';

/**
 * Hook que provê funções loadOptions para AsyncSelect dos campos de itens de NF-e.
 * Mapeia o ID do SearchSelectItem para o código extraído do label.
 */
export function useInvoiceItemSearchOptions() {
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
  const loadNcmOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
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
   * Busca CFOPs para o dropdown.
   */
  const loadCfopOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    const result = await cfopsService.searchSelect({ search, pageSize: 20, pageNumber });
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
  const loadUnitOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    const result = await unitsOfMeasureService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => ({
        id: extractCode(item.label),
        label: item.label,
      })),
    };
  }, []);

  /**
   * Busca origens de mercadoria para o dropdown.
   */
  const loadOriginOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    const result = await merchandiseOriginsService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => ({
        id: extractCode(item.label),
        label: item.label,
      })),
    };
  }, []);

  /**
   * Busca códigos CEST para o dropdown.
   */
  const loadCestOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    const result = await cestCodesService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => ({
        id: extractCode(item.label),
        label: item.label,
      })),
    };
  }, []);

  return { loadNcmOptions, loadCfopOptions, loadUnitOptions, loadOriginOptions, loadCestOptions };
}
