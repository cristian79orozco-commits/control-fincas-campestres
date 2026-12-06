import React from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import type { EmbudoCotizacionesData } from '../../../utils/dashboardMetrics';

interface EmbudoCotizacionesTabProps {
  embudoCotizaciones: EmbudoCotizacionesData;
  fincaActivaNombre?: string;
  periodoLabel?: string;
  onIrACotizaciones?: () => void;
  formatCOP: (v: number) => string;
}

/**
 * Vista Resumida de Embudo Comercial (Capa Visual / Dumb UI).
 * Resume las cotizaciones en solo 3 estados comprensibles al instante:
 * 1) Activas / En Negociación  2) Confirmadas (Ganadas)  3) No Concretadas
 */
export const EmbudoCotizacionesTab: React.FC<EmbudoCotizacionesTabProps> = ({
  embudoCotizaciones,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Histórico Completo',
  onIrACotizaciones,
  formatCOP,
}) => {
  const total = embudoCotizaciones?.total || 0;
  const counts = embudoCotizaciones?.data || [0, 0, 0, 0, 0];
  const tasaConversion = embudoCotizaciones?.tasaConversion || 0;
  const valorNegociacion = embudoCotizaciones?.valorNegociacion || 0;
  const valorConfirmado = embudoCotizaciones?.valorConfirmado || 0;

  const activasNegociacion = (counts[0] || 0) + (counts[1] || 0) + (counts[2] || 0);
  const confirmadas = counts[3] || 0;
  const noConcretadas = counts[4] || 0;

  const pctActivas = total > 0 ? Math.round((activasNegociacion / total) * 1000) / 10 : 0;
  const pctConfirmadas = total > 0 ? Math.round((confirmadas / total) * 1000) / 10 : 0;
  const pctDescartadas = total > 0 ? Math.round((noConcretadas / total) * 1000) / 10 : 0;

  const bloques = [
    {
      id: 'activas',
      titulo: 'En Negociación / Pendientes',
      detalle: 'Cotizaciones activas por cerrar',
      cantidad: activasNegociacion,
      pct: pctActivas,
      valor: formatCOP(valorNegociacion),
      color: 'var(--accent)',
      bg: 'color-mix(in srgb, var(--accent) 14%, transparent)',
      icon: <Clock size={17} />,
    },
    {
      id: 'confirmadas',
      titulo: 'Confirmadas (Ganadas)',
      detalle: 'Convertidas en reserva efectiva',
      cantidad: confirmadas,
      pct: pctConfirmadas,
      valor: formatCOP(valorConfirmado),
      color: '#16a34a',
      bg: 'rgba(22, 163, 74, 0.14)',
      icon: <CheckCircle2 size={17} />,
    },
    {
      id: 'descartadas',
      titulo: 'No Concretadas / Vencidas',
      detalle: 'Solicitudes rechazadas o canceladas',
      cantidad: noConcretadas,
      pct: pctDescartadas,
      valor: null,
      color: '#dc2626',
      bg: 'rgba(220, 38, 38, 0.12)',
      icon: <XCircle size={17} />,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 w-full min-w-0">
      {/* Cabecera resumida del Embudo */}
      <div className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
          <div
            className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
              color: 'var(--primary)',
            }}
          >
            <Target size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tasa de Conversión a Reserva ({fincaActivaNombre} · {periodoLabel})
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
              <span className="font-dashboard text-2xl font-extrabold tabular-nums text-[#16a34a]">
                {tasaConversion}%
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {confirmadas} ganadas de {total} {total === 1 ? 'solicitud' : 'solicitudes'}
              </span>
            </div>
          </div>
        </div>

        {onIrACotizaciones && (
          <button
            type="button"
            onClick={onIrACotizaciones}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] cursor-pointer shrink-0"
          >
            <span>Gestionar Cotizaciones</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* 3 Bloques Claros de Estado */}
      {total === 0 ? (
        <div className="rounded-[var(--rad-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-2)] p-8 text-center text-xs text-[var(--text-muted)]">
          No hay cotizaciones registradas para "{fincaActivaNombre}" en "{periodoLabel}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
          {bloques.map((b, idx) => (
            <div
              key={b.id}
              className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 grid grid-cols-1 content-between gap-3 min-w-0"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--text)]">{b.titulo}</div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{b.detalle}</div>
                </div>
                <div
                  className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center"
                  style={{ background: b.bg, color: b.color }}
                >
                  {b.icon}
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <span
                  className="font-dashboard text-2xl font-extrabold tabular-nums"
                  style={{ color: b.color }}
                >
                  {b.cantidad}
                </span>
                <span
                  className="rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums"
                  style={{ background: b.bg, color: b.color }}
                >
                  {b.pct}%
                </span>
              </div>

              <div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: b.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, b.pct)}%` }}
                    transition={{ duration: 0.55 + idx * 0.08, ease: 'easeOut' }}
                  />
                </div>
                {b.valor && (
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-[var(--text-muted)]">Valor acumulado:</span>
                    <span className="font-dashboard font-bold tabular-nums text-[var(--text)]">
                      {b.valor}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
