import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { EmbudoCotizacionesData } from '../../../utils/dashboardMetrics';

interface EmbudoCotizacionesTabProps {
  embudoCotizaciones: EmbudoCotizacionesData;
  fincaActivaNombre?: string;
  periodoLabel?: string;
  onIrACotizaciones?: () => void;
  formatCOP: (v: number) => string;
}

export const EmbudoCotizacionesTab: React.FC<EmbudoCotizacionesTabProps> = ({
  embudoCotizaciones,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Este Mes',
  onIrACotizaciones,
  formatCOP,
}) => {
  const total = embudoCotizaciones?.total || 0;
  const counts = embudoCotizaciones?.data || [0, 0, 0, 0, 0];
  const pcts = embudoCotizaciones?.porcentajes || [0, 0, 0, 0, 0];
  const tasaConversion = embudoCotizaciones?.tasaConversion || 0;
  const valorNegociacion = embudoCotizaciones?.valorNegociacion || 0;
  const valorConfirmado = embudoCotizaciones?.valorConfirmado || 0;

  const borrador = counts[0] || 0;
  const cotizada = counts[1] || 0;
  const pendiente = counts[2] || 0;
  const confirmada = counts[3] || 0;
  const rechazada = counts[4] || 0;

  const enNegociacion = cotizada + pendiente;

  const stages = useMemo(() => {
    const maxStageCount = Math.max(1, total, borrador, cotizada, pendiente, confirmada);
    return [
      {
        id: 'total',
        label: 'Solicitudes Registradas',
        sublabel: 'Total de oportunidades ingresadas',
        count: total,
        pct: total > 0 ? 100 : 0,
        widthPct: total > 0 ? 100 : 8,
        color: 'var(--text-muted)',
        bg: 'color-mix(in srgb, var(--text-muted) 18%, transparent)',
      },
      {
        id: 'cotizada',
        label: 'Cotizadas & Enviadas',
        sublabel: `${borrador} en borrador · ${cotizada} enviadas`,
        count: borrador + cotizada + pendiente + confirmada,
        pct: total > 0 ? Math.round(((borrador + cotizada + pendiente + confirmada) / total) * 1000) / 10 : 0,
        widthPct: total > 0 ? Math.max(18, ((borrador + cotizada + pendiente + confirmada) / maxStageCount) * 100) : 8,
        color: '#0284c7',
        bg: 'rgba(2, 132, 199, 0.16)',
      },
      {
        id: 'negociacion',
        label: 'En Negociación / Seguimiento',
        sublabel: 'Cotizaciones activas esperando cierre',
        count: enNegociacion,
        pct: total > 0 ? Math.round((enNegociacion / total) * 1000) / 10 : 0,
        widthPct: total > 0 ? Math.max(16, (enNegociacion / maxStageCount) * 100) : 8,
        color: 'var(--accent)',
        bg: 'color-mix(in srgb, var(--accent) 20%, transparent)',
      },
      {
        id: 'confirmada',
        label: 'Confirmadas (Ganadas)',
        sublabel: 'Convertidas en reserva efectiva',
        count: confirmada,
        pct: pcts[3] || 0,
        widthPct: total > 0 ? Math.max(14, (confirmada / maxStageCount) * 100) : 8,
        color: '#16a34a',
        bg: 'rgba(22, 163, 74, 0.18)',
      },
    ];
  }, [total, borrador, cotizada, pendiente, confirmada, enNegociacion, pcts]);

  // SVG Circular Gauge math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, tasaConversion)) / 100) * circumference;

  return (
    <div className="flex flex-col gap-5 w-full min-w-0">
      {/* Grid Principal: Embudo Visual (7 cols) + Efectividad Comercial (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Columna Izquierda: Embudo Escalonado */}
        <div className="lg:col-span-7 rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/40 p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <Target size={16} className="text-[var(--primary)]" />
                <span>Embudo de Conversión Comercial</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {fincaActivaNombre} · {periodoLabel}
              </p>
            </div>
            <span className="rounded-full border border-solid border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--text)]">
              {total} {total === 1 ? 'solicitud' : 'solicitudes'}
            </span>
          </div>

          {total === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No hay cotizaciones registradas para "{fincaActivaNombre}" en el periodo "{periodoLabel}".
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {stages.map((stage, idx) => (
                <div key={stage.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-bold text-[var(--text)]">{stage.label}</span>
                      <span className="hidden sm:inline text-[11px] text-[var(--text-muted)] ml-2">
                        · {stage.sublabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-dashboard font-extrabold text-[var(--text)]">
                        {stage.count}
                      </span>
                      <span
                        className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: stage.bg, color: stage.color }}
                      >
                        {stage.pct}%
                      </span>
                    </div>
                  </div>

                  {/* Barra Escalonada Animada */}
                  <div className="h-8 w-full rounded-xl bg-[var(--surface)] border border-solid border-[var(--border)]/70 p-1 flex items-center overflow-hidden">
                    <motion.div
                      className="h-full rounded-lg flex items-center px-2.5 text-[11px] font-bold text-white shadow-sm"
                      style={{
                        backgroundColor: stage.color,
                        minWidth: stage.count > 0 ? '42px' : '0px',
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: stage.count > 0 ? `${stage.widthPct}%` : '0%' }}
                      transition={{ duration: 0.55 + idx * 0.08, ease: 'easeOut' }}
                    >
                      {stage.count > 0 && stage.widthPct > 24 && (
                        <span className="truncate opacity-95">{stage.pct}%</span>
                      )}
                    </motion.div>
                  </div>
                </div>
              ))}

              {/* Bloque separado de Rechazadas / Vencidas */}
              <div className="mt-1 flex items-center justify-between rounded-xl border border-solid border-[#dc2626]/20 bg-[#dc2626]/8 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-[#dc2626] font-semibold">
                  <XCircle size={15} />
                  <span>Descartadas / Rechazadas / Vencidas</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-dashboard font-bold text-[#dc2626]">{rechazada}</span>
                  <span className="text-[11px] text-[#dc2626]/80">({pcts[4] || 0}%)</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Columna Derecha: Gauge de Efectividad & Pipeline Financiero */}
        <div className="lg:col-span-5 rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/40 p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <TrendingUp size={16} className="text-[#16a34a]" />
              <span>Efectividad Comercial</span>
            </div>
            <span className="rounded-full bg-[#16a34a]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#16a34a]">
              Cierre real
            </span>
          </div>

          {/* Gauge Radial SVG de Conversión */}
          <div className="flex items-center justify-center py-2">
            <div className="relative flex items-center justify-center">
              <svg width="136" height="136" className="-rotate-90">
                <circle
                  cx="68"
                  cy="68"
                  r={radius}
                  fill="none"
                  stroke="var(--surface-3)"
                  strokeWidth="12"
                />
                <motion.circle
                  cx="68"
                  cy="68"
                  r={radius}
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-dashboard text-2xl font-extrabold tabular-nums text-[var(--text)]">
                  {tasaConversion}%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Conversión
                </span>
              </div>
            </div>
          </div>

          {/* Tarjetas Financieras del Pipeline */}
          <div className="grid grid-cols-1 gap-2.5">
            <div className="rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)]/85 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Clock size={15} className="text-[var(--accent)] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text)] truncate">
                    En Negociación ({enNegociacion + borrador})
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Potencial por cerrar</div>
                </div>
              </div>
              <span className="font-dashboard text-xs sm:text-sm font-extrabold tabular-nums text-[var(--accent)] shrink-0">
                {formatCOP(valorNegociacion)}
              </span>
            </div>

            <div className="rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)]/85 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 size={15} className="text-[#16a34a] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text)] truncate">
                    Cerrado / Confirmado ({confirmada})
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Convertido a reserva</div>
                </div>
              </div>
              <span className="font-dashboard text-xs sm:text-sm font-extrabold tabular-nums text-[#16a34a] shrink-0">
                {formatCOP(valorConfirmado)}
              </span>
            </div>
          </div>

          {onIrACotizaciones && (
            <button
              type="button"
              onClick={onIrACotizaciones}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] text-xs font-semibold text-[var(--text)] inline-flex items-center justify-center gap-2 transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98]"
            >
              <span>Gestionar Cotizaciones Activas</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
