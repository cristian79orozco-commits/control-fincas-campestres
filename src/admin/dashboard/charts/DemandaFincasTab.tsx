import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Award, BedDouble, Building2, CalendarRange } from 'lucide-react';
import type { RendimientoFincaItem } from '../../../utils/dashboardMetrics';

interface DemandaFincasTabProps {
  rendimientoFincas: RendimientoFincaItem[];
  fincaActivaNombre?: string;
  periodoLabel?: string;
  onVerHistoricoCompleto?: () => void;
  formatCOP: (v: number) => string;
  formatCompactCOP: (v: number) => string;
}

/**
 * Vista Resumida de Demanda por Finca (Capa Visual / Dumb UI).
 * Muestra únicamente lo esencial: Finca Líder, Total Noches/Reservas y un ranking unificado
 * sin duplicar información entre gráficos y tablas densas.
 */
export const DemandaFincasTab: React.FC<DemandaFincasTabProps> = ({
  rendimientoFincas,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Histórico Completo',
  onVerHistoricoCompleto,
  formatCOP,
  formatCompactCOP,
}) => {
  const safeList = useMemo(
    () => (Array.isArray(rendimientoFincas) ? rendimientoFincas : []),
    [rendimientoFincas]
  );

  const fincasConActividad = useMemo(
    () => safeList.filter((f) => f.totalIngresos > 0 || f.reservasCount > 0),
    [safeList]
  );

  const topFincas = useMemo(() => fincasConActividad.slice(0, 6), [fincasConActividad]);

  const { totalIngresosGlobal, totalNochesGlobal, totalReservasGlobal, fincaLider, maxIngresos } =
    useMemo(() => {
      const ingresos = safeList.reduce((acc, f) => acc + (f.totalIngresos || 0), 0);
      const noches = safeList.reduce((acc, f) => acc + (f.nochesTotal || 0), 0);
      const reservas = safeList.reduce((acc, f) => acc + (f.reservasCount || 0), 0);
      const lider = fincasConActividad[0] || null;
      const max = topFincas.reduce((m, f) => Math.max(m, f.totalIngresos || 0), 0);
      return {
        totalIngresosGlobal: ingresos,
        totalNochesGlobal: noches,
        totalReservasGlobal: reservas,
        fincaLider: lider,
        maxIngresos: max,
      };
    }, [safeList, fincasConActividad, topFincas]);

  if (fincasConActividad.length === 0) {
    return (
      <div className="rounded-[var(--rad-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-2)] p-6 sm:p-10 text-center flex flex-col items-center justify-center gap-3">
        <div
          className="h-12 w-12 rounded-2xl flex items-center justify-center"
          style={{
            background: 'color-mix(in srgb, var(--primary) 12%, transparent)',
            color: 'var(--primary)',
          }}
        >
          <Building2 size={22} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-[var(--text)]">
            Sin reservas para {fincaActivaNombre} en "{periodoLabel}"
          </h4>
          <p className="text-xs text-[var(--text-muted)] mt-1 max-w-md mx-auto">
            Cambia el selector de periodo o abre el histórico completo para comparar tus propiedades.
          </p>
        </div>
        {onVerHistoricoCompleto && (
          <button
            type="button"
            onClick={onVerHistoricoCompleto}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
          >
            <CalendarRange size={14} />
            <span>Ver Histórico Completo</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 w-full min-w-0">
      {/* 1. Resumen Rápido (Solo 2 cifras esenciales) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        <div className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
              Finca #1 en Ingresos ({periodoLabel})
            </div>
            <div className="mt-0.5 font-dashboard text-base sm:text-lg font-extrabold text-[var(--primary)] truncate">
              {fincaLider?.nombre || '—'}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] tabular-nums truncate">
              {fincaLider ? `${formatCOP(fincaLider.totalIngresos)} · ${fincaLider.reservasCount} reservas` : '—'}
            </div>
          </div>
          <div
            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--accent) 15%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <Award size={18} />
          </div>
        </div>

        <div className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
              Volumen Total de Estadías
            </div>
            <div className="mt-0.5 font-dashboard text-base sm:text-lg font-extrabold tabular-nums text-[var(--text)]">
              {totalReservasGlobal} {totalReservasGlobal === 1 ? 'reserva' : 'reservas'} · {totalNochesGlobal} noches
            </div>
            <div className="text-[11px] text-[var(--text-muted)] tabular-nums truncate">
              Facturación alojamiento: {formatCOP(totalIngresosGlobal)}
            </div>
          </div>
          <div
            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
              color: 'var(--primary)',
            }}
          >
            <BedDouble size={18} />
          </div>
        </div>
      </div>

      {/* 2. Ranking Unificado PC & Móvil (claro, sin duplicar tabla + gráfico) */}
      <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 grid grid-cols-1 gap-3 w-full min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="text-sm font-bold text-[var(--text)]">
            Rendimiento por Propiedad
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            Ingresos de alojamiento · {topFincas.length} {topFincas.length === 1 ? 'finca activa' : 'fincas activas'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 w-full">
          {topFincas.map((finca, idx) => {
            const sharePct =
              totalIngresosGlobal > 0
                ? Math.round(((finca.totalIngresos || 0) / totalIngresosGlobal) * 1000) / 10
                : 0;
            const barWidth =
              maxIngresos > 0 ? Math.max(8, ((finca.totalIngresos || 0) / maxIngresos) * 100) : 0;
            const isLeader = idx === 0;

            return (
              <div
                key={finca.id}
                className="w-full rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] p-3.5 sm:px-4 sm:py-3 grid grid-cols-1 gap-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 w-full">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 w-full sm:w-auto">
                    <span
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold mt-0.5 sm:mt-0"
                      style={{
                        background: isLeader
                          ? 'color-mix(in srgb, var(--accent) 18%, transparent)'
                          : 'var(--surface-2)',
                        color: isLeader ? 'var(--accent)' : 'var(--text-muted)',
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold text-[var(--text)] break-words">
                        {finca.nombre}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums mt-0.5">
                        {finca.reservasCount} {finca.reservasCount === 1 ? 'reserva' : 'reservas'} · {finca.nochesTotal} noches · Ticket prom. {formatCompactCOP(finca.ticketPromedio)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between sm:block sm:text-right shrink-0 pl-8 sm:pl-0">
                    <div className="font-dashboard text-xs sm:text-sm font-extrabold tabular-nums text-[var(--text)]">
                      {formatCOP(finca.totalIngresos)}
                    </div>
                    <div
                      className="text-[11px] font-bold tabular-nums"
                      style={{ color: isLeader ? 'var(--accent)' : 'var(--primary)' }}
                    >
                      {sharePct}% del total
                    </div>
                  </div>
                </div>

                {/* Barra de progreso proporcional */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: isLeader
                        ? 'linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 75%, white))'
                        : 'linear-gradient(90deg, var(--primary), var(--primary-h))',
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${barWidth}%` }}
                    transition={{ duration: 0.55 + idx * 0.06, ease: 'easeOut' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
