import { CheckCircle2, XCircle, FileEdit, Hash, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type { InvoiceEvent, InvoiceError } from '@/types';
import { InvoiceEventTypeEnum } from '@/types/invoice/enums';
import { formatDateTime } from '@/utils';
import { EVENT_TYPE_LABELS, ERROR_SOURCE_LABELS } from '../constants';

/**
 * Props do componente de timeline.
 */
interface InvoiceTimelineProps {
  events: InvoiceEvent[];
  errors: InvoiceError[];
}

/**
 * Retorna ícone e cor baseado no tipo de evento.
 */
const getEventIcon = (eventType: InvoiceEventTypeEnum) => {
  switch (eventType) {
    case InvoiceEventTypeEnum.Authorization:
      return { icon: CheckCircle2, color: 'text-green-500' };
    case InvoiceEventTypeEnum.Cancellation:
      return { icon: XCircle, color: 'text-red-500' };
    case InvoiceEventTypeEnum.CorrectionLetter:
      return { icon: FileEdit, color: 'text-blue-500' };
    case InvoiceEventTypeEnum.NumberVoiding:
      return { icon: Hash, color: 'text-orange-500' };
    default:
      return { icon: AlertTriangle, color: 'text-muted-foreground' };
  }
};

/**
 * Timeline de eventos e erros de uma NF-e.
 */
const InvoiceTimeline: React.FC<InvoiceTimelineProps> = ({ events, errors }) => {
  return (
    <div className="space-y-4">
      {events.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Eventos ({events.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {events.map((event) => {
              const { icon: Icon, color } = getEventIcon(event.eventType);
              return (
                <div key={event.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm">
                        {EVENT_TYPE_LABELS[event.eventType]}
                        {event.sequenceNumber > 1 && ` (${event.sequenceNumber}ª)`}
                      </span>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatDateTime(event.eventDate)}
                      </span>
                    </div>
                    {event.protocol && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Protocolo: <span className="font-mono">{event.protocol}</span>
                      </p>
                    )}
                    {event.description && (
                      <p className="text-xs mt-1">{event.description}</p>
                    )}
                    {event.sefazStatusMessage && (
                      <p className="text-xs text-muted-foreground mt-1">
                        SEFAZ [{event.sefazStatusCode}]: {event.sefazStatusMessage}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Erros ({errors.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {errors.map((error) => (
              <div key={error.id} className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-destructive" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-destructive">
                      {ERROR_SOURCE_LABELS[error.errorSource]}
                      {error.errorCode && ` [${error.errorCode}]`}
                    </span>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {formatDateTime(error.occurredAt)}
                    </span>
                  </div>
                  <p className="text-xs mt-1">{error.errorMessage}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InvoiceTimeline;
