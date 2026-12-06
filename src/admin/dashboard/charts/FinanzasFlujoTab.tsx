import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { motion } from 'framer-motion';
import { Wallet, AlertCircle, CheckCircle2, PieChart as PieIcon, Sparkles, BarChart3 } from 'lucide-react';
import type { SerieMensualFinanzas } from '../../../utils/dashboardMetrics';
import { ChartGlassTooltip } from './ChartGlassTooltip';

interface FinanzasFlujoTabProps {
  serieFinanzas: SerieMensualFinanzas;
  ingresosHospedaje: number;
  ingresosAlimentacion: number;
  saldoPendiente: number;
  comisionBroker?: number;
  fincaActivaNombre?: string;
  formatCOP: (v: number) => string;
  formatCompactCOP: (v: number) => string;
}

type ModoVisualizacionFinanzas = 'bruto' | 'neto';

export const FinanzasFlujoTab: React.FC<FinanzasFlujoTabProps> = ({
  serieFinanzas,
  ingresosHospedaje,
  ingresosAlimentacion,
  saldoPendiente,
  comisionBroker = 0,
  fincaActivaNombre = 'Todas las fincas',
  formatCOP,
  formatCompactCOP,
}) => {
  const [modo, setModo] = useState<ModoVisualizacionFinanzas>('bruto');

  const chartData = useMemo(() => {
    const labels = serieFinanzas?.labels || [];
    const alojamiento = serieFinanzas?.alojamiento || [];
    const alimentacion = serieFinanzas?.alimentacion || [];
    const saldos = serieFinanzas?.saldosPendientes || [];
    const netoAloja = serieFinanzas?.ingresoNetoAlojamiento || [];
    const reservasCount = serieFinanzas?.reservasCount || [];

    return labels.map((label, idx) => ({
      mes: label,
      alojamiento: alojamiento[idx] || 0,
      alimentacion: alimentacion[idx] || 0,
      saldoPendiente: saldos[idx] || 0,
      comisionAlojamiento: netoAloja[idx] || 0,
      reservas: reservasCount[idx] || 0,
    }));
  }, [serieFinanzas]);

  const tieneMovimientoSerie = useMemo(() => {
    return chartData.some(
      (d) => d.alojamiento > 0 || d.alimentacion > 0 || d.saldoPendiente > 0 || d.comisionAlojamiento > 0
    );
  }, [chartData]);

  const totalRecaudado = Math.max(0, ingresosHospedaje) + Math.max(0, ingresosAlimentacion);
  const totalCartera = totalRecaudado + Math.max(0, saldoPendiente);
  const tasaRecaudo = totalCartera > 0 ? Math.round((totalRecaudado / totalCartera) * 1000) / 10 : 0;
  const gananciaNetaTotal = Math.max(0, comisionBroker) + Math.max(0, ingresosAlimentacion);

  const donutItems = useMemo(() => {
    const items = [
      {
        id: 'alojamiento',
        name: 'Alojamiento (Propietarios)',
        shortName: 'Alojamiento',
        value: Math.max(0, ingresosHospedaje),
        color: 'var(--primary)',
      },
      {
        id: 'alimentacion',
        name: 'Menús & Gastronomía (Admin)',
        shortName: 'Menús Admin',
        value: Math.max(0, ingresosAlimentacion),
        color: 'var(--accent)',
      },
      {
        id: 'pendiente',
        name: 'Saldos Pendientes por Cobrar',
        shortName: 'Saldo Pendiente',
        value: Math.max(0, saldoPendiente),
        color: '#dc2626',
      },
    ];
    return items.map((item) => ({
      ...item,
      pct: totalCartera > 0 ? Math.round((item.value / totalCartera) * 1000) / 10 : 0,
    }));
  }, [ingresosHospedaje, ingresosAlimentacion, saldoPendiente, totalCartera]);

  const donutRenderData = useMemo(() => {
    if (totalCartera <= 0) {
      return [{ id: 'empty', name: 'Sin movimientos', value: 1, color: 'var(--surface-3)' }];
    }
    return donutItems.filter((d) => d.value > 0);
  }, [donutItems, totalCartera]);

  return (
    <div className="flex flex-col gap-5 w-full min-w-0">
      {/* 1. Tira de 3 Micro-KPIs Ejecutivos para lectura en 2 segundos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {modo === 'bruto' ? 'Recaudado del Periodo' : 'Tu Ganancia Neta Est.'}
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--primary)] truncate">
              {formatCOP(modo === 'bruto' ? totalRecaudado : gananciaNetaTotal)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] truncate">
              {modo === 'bruto' ? 'Alojamiento + Menús cobrados' : 'Comisión alojamiento + Menús'}
            </div>
          </div>
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center">
            <Wallet size={18} />
          </div>
        </div>

        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Pendiente por Cobrar
            </div>
            <div
              className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums truncate"
              style={{ color: saldoPendiente > 0 ? '#dc2626' : 'var(--success)' }}
            >
              {formatCOP(saldoPendiente)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] truncate">
              {saldoPendiente > 0 ? 'Saldos activos en check-in' : 'Cartera 100% al día'}
            </div>
          </div>
          <div
            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: saldoPendiente > 0 ? 'rgba(220,38,38,0.12)' : 'color-mix(in srgb, var(--success) 15%, transparent)',
              color: saldoPendiente > 0 ? '#dc2626' : 'var(--success)',
            }}
          >
            <AlertCircle size={18} />
          </div>
        </div>

        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Efectividad de Recaudo
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text)]">
              {tasaRecaudo}%
            </div>
            <div className="mt-1 h-1.5 w-28 max-w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
              <motion.div
                className="h-full rounded-full bg-[var(--primary)]"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, tasaRecaudo)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center">
            <CheckCircle2 size={18} />
          </div>
        </div>
      </div>

      {/* 2. Grid Principal Asimétrico: Evolución (7 cols PC) + Salud de Cartera (5 cols PC) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Columna Izquierda: Evolución Mensual (Últimos 6 Meses) */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/40 p-4 sm:p-5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <BarChart3 size={16} className="text-[var(--primary)]" />
                <span>Evolución Últimos 6 Meses</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {fincaActivaNombre} · {modo === 'bruto' ? 'Barras apiladas + tendencia pendiente' : 'Comisión estimada + menús admin'}
              </p>
            </div>

            {/* Toggle Facturación Bruta vs Ganancia Neta */}
            <div className="inline-flex rounded-xl bg-[var(--surface-2)] border border-solid border-[var(--border)] p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setModo('bruto')}
                className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] ${
                  modo === 'bruto'
                    ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm border border-solid border-[var(--border)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-transparent'
                }`}
              >
                Flujo Total
              </button>
              <button
                type="button"
                onClick={() => setModo('neto')}
                className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-all active:scale-[0.98] ${
                  modo === 'neto'
                    ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm border border-solid border-[var(--border)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-transparent'
                }`}
              >
                <Sparkles size={12} />
                Mi Ganancia
              </button>
            </div>
          </div>

          {/* Leyenda HTML Externa Nítida */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--primary)]" />
              <span className="text-[var(--text-muted)] font-medium">
                {modo === 'bruto' ? 'Alojamiento (Fincas)' : 'Comisión Alojamiento'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" />
              <span className="text-[var(--text-muted)] font-medium">Alimentación (Admin)</span>
            </div>
            {modo === 'bruto' && (
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-solid border-[#dc2626] bg-[#dc2626]/20" />
                <span className="text-[var(--text-muted)] font-medium">Saldo Pendiente</span>
              </div>
            )}
          </div>

          {/* Gráfico Recharts ComposedChart */}
          <div className="relative h-[250px] sm:h-[270px] w-full min-w-0">
            {!tieneMovimientoSerie && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="rounded-full border border-solid border-[var(--border)] bg-[var(--surface)]/90 px-4 py-1.5 text-xs font-medium text-[var(--text-muted)] shadow-sm backdrop-blur-sm">
                  Sin reservas registradas en los últimos 6 meses para esta selección
                </div>
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradAlojamiento" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.55} />
                  </linearGradient>
                  <linearGradient id="gradAlimentacion" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.6} />
                  </linearGradient>
                  <linearGradient id="gradSaldoArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#dc2626" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#dc2626" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="var(--border)"
                  strokeOpacity={0.7}
                />
                <XAxis
                  dataKey="mes"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={54}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  tickFormatter={(v) => formatCompactCOP(Number(v))}
                />
                <Tooltip
                  cursor={{ fill: 'var(--surface-3)', opacity: 0.45, radius: 6 }}
                  content={
                    <ChartGlassTooltip
                      formatValue={formatCOP}
                      showTotal={true}
                      totalLabel={modo === 'bruto' ? 'Consolidado del mes' : 'Tu ganancia del mes'}
                      extraMetaRenderer={(item) =>
                        item.reservas > 0 ? (
                          <span>{item.reservas} {item.reservas === 1 ? 'reserva registrada' : 'reservas registradas'}</span>
                        ) : null
                      }
                    />
                  }
                />

                {modo === 'bruto' ? (
                  <>
                    <Bar
                      dataKey="alojamiento"
                      name="Alojamiento (Fincas)"
                      stackId="ingresos"
                      fill="url(#gradAlojamiento)"
                      radius={[0, 0, 4, 4]}
                      maxBarSize={42}
                      animationDuration={650}
                    />
                    <Bar
                      dataKey="alimentacion"
                      name="Alimentación (Admin)"
                      stackId="ingresos"
                      fill="url(#gradAlimentacion)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                      animationDuration={750}
                    />
                    <Area
                      type="monotone"
                      dataKey="saldoPendiente"
                      name="Saldo Pendiente"
                      stroke="#dc2626"
                      strokeWidth={2.5}
                      fill="url(#gradSaldoArea)"
                      dot={{ r: 3.5, fill: '#dc2626', strokeWidth: 2, stroke: 'var(--surface)' }}
                      activeDot={{ r: 5.5, fill: '#dc2626', strokeWidth: 2, stroke: 'var(--surface)' }}
                      animationDuration={800}
                    />
                  </>
                ) : (
                  <>
                    <Bar
                      dataKey="comisionAlojamiento"
                      name="Comisión Alojamiento"
                      stackId="ganancia"
                      fill="url(#gradAlojamiento)"
                      radius={[0, 0, 4, 4]}
                      maxBarSize={42}
                      animationDuration={650}
                    />
                    <Bar
                      dataKey="alimentacion"
                      name="Menús & Gastronomía"
                      stackId="ganancia"
                      fill="url(#gradAlimentacion)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                      animationDuration={750}
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Columna Derecha: Composición de Cartera con Donut Hero + Desglose Pro */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)]/40 p-4 sm:p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <PieIcon size={16} className="text-[var(--accent)]" />
              <span>Composición de Cartera</span>
            </div>
            <span className="rounded-full bg-[var(--surface)] border border-solid border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
              Periodo activo
            </span>
          </div>

          {/* Donut con Total Cartera en el centro */}
          <div className="relative h-[195px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutRenderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="64%"
                  outerRadius="90%"
                  paddingAngle={totalCartera > 0 ? 3 : 0}
                  cornerRadius={6}
                  stroke="none"
                  animationDuration={700}
                >
                  {donutRenderData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                {totalCartera > 0 && (
                  <Tooltip content={<ChartGlassTooltip formatValue={formatCOP} />} />
                )}
              </PieChart>
            </ResponsiveContainer>

            {/* Métrica Central Hero */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Total Cartera
              </span>
              <span className="font-dashboard text-base sm:text-lg font-extrabold tabular-nums text-[var(--text)] leading-tight mt-0.5">
                {formatCompactCOP(totalCartera)}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] tabular-nums mt-0.5">
                {formatCOP(totalCartera)}
              </span>
            </div>
          </div>

          {/* Desglose Interactivo en Filas con Barras de Proporción */}
          <div className="flex flex-col gap-2.5 mt-2">
            {donutItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)]/80 px-3 py-2 transition-colors hover:border-[var(--accent)]/60"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[var(--text)]">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-dashboard font-bold tabular-nums text-[var(--text)]">
                      {formatCOP(item.value)}
                    </span>
                    <span className="rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[var(--text-muted)]">
                      {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, item.pct)}%` }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
