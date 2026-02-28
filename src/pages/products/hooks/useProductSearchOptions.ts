import { useCallback } from 'react';
import { ncmsService, cestCodesService, cfopsService, unitsOfMeasureService, merchandiseOriginsService } from '@/services/fiscal';
import { maskNCM } from '@/utils';
import type { SearchSelectResult, SearchSelectParams } from '@/types/common';

/**
 * Hook que provê funções loadOptions para AsyncSelect dos campos de produto.
 * Para NCM e CEST, mapeia o ID para o CÓDIGO (string).
 * Para unidades e origens de mercadoria, retorna o ID (Guid) do backend.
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

  /**
   * Busca unidades de medida para o dropdown.
   * Retorna o ID (Guid) da unidade como valor, e o label completo para exibição.
   */
  const loadUnitOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    const result = await unitsOfMeasureService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => ({
        id: item.id,
        label: item.label,
      })),
    };
  }, []);

  /**
   * Busca origens de mercadoria para o dropdown.
   * Retorna o ID (Guid) da origem como valor, e o label completo para exibição.
   */
  const loadMerchandiseOriginOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    const result = await merchandiseOriginsService.searchSelect({ search, pageSize: 20, pageNumber });
    return {
      ...result,
      items: result.items.map(item => ({
        id: item.id,
        label: item.label,
      })),
    };
  }, []);

  /**
   * Busca CFOPs para o dropdown.
   * Retorna o código numérico do CFOP como valor.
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

  return { loadNcmOptions, loadCestOptions, loadCfopOptions, loadUnitOptions, loadMerchandiseOriginOptions };
}
