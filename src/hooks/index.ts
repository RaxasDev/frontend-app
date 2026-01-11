/**
 * Re-exportação centralizada dos hooks.
 */
export { useIsMobile } from './useIsMobile';
export { useDebounce } from './useDebounce';
export { useTheme } from './theme';
export { useCustomerLimitCheck } from './useCustomerLimitCheck';
export { useNotifications } from './notifications';
// Re-exporta useToast do ToastProvider para manter compatibilidade
export { useToast } from '@/components/ui/ToastProvider';
