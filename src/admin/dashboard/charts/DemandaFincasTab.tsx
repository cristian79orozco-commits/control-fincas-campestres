import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { Award, BedDouble, Receipt, Building2, CalendarRange } from 'lucide-react';
import type { RendimientoFincaItem } from '../../../utils/dashboardMetrics';
import { ChartGlassTooltip } from './ChartGlassTooltip';

interface DemandaFincasTabProps {
  rendimientoFincas: RendimientoFincaItem[];
  fincaActivaNombre?: string;
  periodoLabel?: string;
  onVerHistoricoCompleto?: () => void;
  formatCOP: (v: number) => string;
  formatCompactCOP: (v: number) => string;
}

export const DemandaFincasTab: React.FC<DemandaFincasTabProps> = ({
  rendimientoFincas,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Este Mes',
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

  const topFincas = useMemo(() => {
    const base = fincasConActividad.length > 0 ? fincasConActividad : safeList;
    return base.slice(0, 7);
  }, [fincasConActividad, safeList]);

  const { totalIngresosGlobal, totalNochesGlobal, totalReservasGlobal, ticketPromedioGlobal, fincaLider } =
    useMemo(() => {
      const ingresos = safeList.reduce((acc, f) => acc + (f.totalIngresos || 0), 0);
      const noches = safeList.reduce((acc, f) => acc + (f.nochesTotal || 0), 0);
      const reservas = safeList.reduce((acc, f) => acc + (f.reservasCount || 0), 0);
      const ticket = reservas > 0 ? Math.round(ingresos / reservas) : 0;
      const lider = fincasConActividad[0] || null;
      return {
        totalIngresosGlobal: ingresos,
        totalNochesGlobal: noches,
        totalReservasGlobal: reservas,
        ticketPromedioGlobal: ticket,
        fincaLider: lider,
      };
    }, [safeList, fincasConActividad]);

  const chartData = useMemo(
    () =>
      topFincas.map((f, index) => ({
        nombre: f.nombre.length > 18 ? `${f.nombre.slice(0, 17)}…` : f.nombre,
        nombreCompleto: f.nombre,
        ingresos: f.totalIngresos || 0,
        reservas: f.reservasCount || 0,
        noches: f.nochesTotal || 0,
        ticketPromedio: f.ticketPromedio || 0,
        participacion:
          totalIngresosGlobal > 0
            ? Math.round(((f.totalIngresos || 0) / totalIngresosGlobal) * 1000) / 10
            : 0,
        rank: index + 1,
      })),
    [topFincas, totalIngresosGlobal]
  );

  if (fincasConActividad.length === 0) {
    return (
      <div className="rounded-[var(--rad-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-2)]/50 p-6 sm:p-10 text-center flex flex-col items-center justify-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
          <Building2 size={22} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-[var(--text)]">
            Sin reservas registradas para {fincaActivaNombre} en "{periodoLabel}"
          </h4>
          <p className="text-xs text-[var(--text-muted)] mt-1 max-w-md mx-auto">
            Cambia el selector superior de periodo o consulta el histórico completo para comparar el rendimiento por finca.
          </p>
        </div>
        {onVerHistoricoCompleto && (
          <button
            type="button"
            onClick={onVerHistoricoCompleto}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <CalendarRange size={14} />
            Ver Histórico Completo
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full min-w-0">
      {/* 1. Micro-KPIs del Ranking de Fincas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Finca Líder ({periodoLabel})
            </div>
            <div className="mt-0.5 font-dashboard text-base sm:text-lg font-extrabold text-[var(--primary)] truncate">
              {fincaLider?.nombre || '—'}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] tabular-nums truncate">
              {fincaLider ? `${formatCOP(fincaLider.totalIngresos)} · ${fincaLider.reservasCount} res.` : 'Sin datos'}
            </div>
          </div>
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center">
            <Award size={18} />
          </div>
        </div>

        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Ocupación Acumulada
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text)]">
              {totalNochesGlobal} noches
            </div>
            <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
              En {totalReservasGlobal} {totalReservasGlobal === 1 ? 'reserva efectiva' : 'reservas efectivas'}
            </div>
          </div>
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center">
            <BedDouble size={18} />
          </div>
        </div>

        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Ticket Promedio Alojamiento
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text)]">
              {formatCOP(ticketPromedioGlobal)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Promedio por estadía confirmada
            </div>
          </div>
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[var(--surface-3)] text-[var(--text)] flex items-center justify-center">
            <Receipt size={18} />
          </div>
        </div>
      </div>

      {/* 2. Gráfico Horizontal + Tabla / Cards Comparativas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Gráfico de Barras Horizontales */}
        <div className="lg:col-span-6 rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/40 p-4 sm:p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <div className="text-sm font-bold text-[var(--text)]">
                Ranking por Ingresos de Alojamiento
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Top {topFincas.length} {topFincas.length === 1 ? 'propiedad' : 'propiedades'} · {periodoLabel}
              </p>
            </div>
          </div>

          <div
            className="w-full min-w-0"
            style={{ height: `${Math.max(220, chartData.length * 46)}px` }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="gradFincaTop" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.75} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="gradFincaAccent" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.75} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  horizontal={false}
                  stroke="var(--border)"
                  strokeOpacity={0.65}
                />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickFormatter={(v) => formatCompactCOP(Number(v))}
                />
                <YAxis
                  type="category"
                  dataKey="nombre"
                  axisLine={false}
                  tickLine={false}
                  width={118}
                  tick={{ fill: 'var(--text)', fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--surface-3)', opacity: 0.45 }}
                  content={
                    <ChartGlassTooltip
                      formatValue={formatCOP}
                      extraMetaRenderer={(item) => (
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-[var(--text)]">{item.nombreCompleto}</span>
                          <span>
                            {item.reservas} reservas · {item.noches} noches · {item.participacion}% del total
                          </span>
                          <span>Ticket promedio: {formatCOP(item.ticketPromedio)}</span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="ingresos"
                  name="Ingresos Alojamiento"
                  radius={[0, 8, 8, 0]}
                  barSize={24}
                  animationDuration={700}
                >
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={entry.nombreCompleto}
                      fill={idx === 0 ? 'url(#gradFincaAccent)' : 'url(#gradFincaTop)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabla Compacta (PC) + Tarjetas Modulares (Móvil) */}
        <div className="lg:col-span-6 rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/40 p-4 sm:p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="text-sm font-bold text-[var(--text)]">Desglose Comparativo</div>
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Participación & Ticket
            </span>
          </div>

          {/* Vista PC: Tabla Densa y Clara */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-solid border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2 pr-2 font-semibold">#</th>
                  <th className="py-2 px-2 font-semibold">Finca</th>
                  <th className="py-2 px-2 font-semibold text-right">Res. / Noches</th>
                  <th className="py-2 px-2 font-semibold text-right">Ticket Prom.</th>
                  <th className="py-2 pl-2 font-semibold text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-solid divide-[var(--border)]/60">
                {chartData.map((item) => (
                  <tr
                    key={item.nombreCompleto}
                    className="transition-colors hover:bg-[var(--surface)]/70"
                  >
                    <td className="py-2.5 pr-2">
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                          item.rank === 1
                            ? 'bg-[var(--accent)]/20 text-[var(--accent)]'
                            : 'bg-[var(--surface-3)] text-[var(--text-muted)]'
                        }`}
                      >
                        {item.rank}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 max-w-[165px]">
                      <div className="font-semibold text-[var(--text)] truncate" title={item.nombreCompleto}>
                        {item.nombreCompleto}
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: item.rank === 1 ? 'var(--accent)' : 'var(--primary)',
                          }}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, item.participacion)}%` }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      <span className="font-semibold text-[var(--text)]">{item.reservas}</span> · {item.noches}n
                    </td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      {formatCompactCOP(item.ticketPromedio)}
                    </td>
                    <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                      <div className="font-dashboard font-bold tabular-nums text-[var(--text)]">
                        {formatCOP(item.ingresos)}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] tabular-nums">
                        {item.participacion}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vista Móvil: Tarjetas Modulares Táctiles (< 768px) */}
          <div className="flex flex-col gap-2.5 md:hidden">
            {chartData.map((item) => (
              <div
                key={item.nombreCompleto}
                className="rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)]/85 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        item.rank === 1
                          ? 'bg-[var(--accent)]/20 text-[var(--accent)]'
                          : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                      }`}
                    >
                      #{item.rank}
                    </span>
                    <span className="font-bold text-xs text-[var(--text)] truncate">
                      {item.nombreCompleto}
                    </span>
                  </div>
                  <span className="rounded-md bg-[var(--primary)]/12 px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--primary)] shrink-0">
                    {item.participacion}%
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.rank === 1 ? 'var(--accent)' : 'var(--primary)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, item.participacion)}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <div className="text-[var(--text-muted)]">Ingresos</div>
                    <div className="font-dashboard font-bold tabular-nums text-[var(--text)]">
                      {formatCompactCOP(item.ingresos)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Estancia</div>
                    <div className="font-semibold tabular-nums text-[var(--text)]">
                      {item.reservas} res · {item.noches}n
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[var(--text-muted)]">Ticket Prom.</div>
                    <div className="font-semibold tabular-nums text-[var(--text)]">
                      {formatCompactCOP(item.ticketPromedio)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
