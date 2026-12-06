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

  // Solo mostrar la línea de Saldo Pendiente si existe saldo real > 0 en algún mes (evita línea pegada al eje X)
  const haySaldoPendienteEnSerie = useMemo(() => {
    return chartData.some((d) => d.saldoPendiente > 0);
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
        value: Math.max(0, ingresosHospedaje),
        color: 'var(--primary)',
      },
      {
        id: 'alimentacion',
        name: 'Menús & Gastronomía (Admin)',
        value: Math.max(0, ingresosAlimentacion),
        color: 'var(--accent)',
      },
      {
        id: 'pendiente',
        name: 'Saldos Pendientes por Cobrar',
        value: Math.max(0, saldoPendiente),
        color: '#dc2626',
      },
    ];
    // Mostrar los que tienen valor > 0 (y siempre mostrar Alojamiento + Menús aunque estén en $0 para dar contexto)
    const filtrados = items.filter((it) => it.id !== 'pendiente' || it.value > 0);
    return filtrados.map((item) => ({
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
      {/* 1. Tira de 3 Micro-KPIs Ejecutivos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
              {modo === 'bruto' ? 'Recaudado del Periodo' : 'Tu Ganancia Neta Est.'}
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--primary)] truncate">
              {formatCOP(modo === 'bruto' ? totalRecaudado : gananciaNetaTotal)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] truncate">
              {modo === 'bruto' ? 'Alojamiento + Menús cobrados' : 'Comisión alojamiento + Menús'}
            </div>
          </div>
          <div
            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
              color: 'var(--primary)',
            }}
          >
            <Wallet size={18} />
          </div>
        </div>

        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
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
              background: saldoPendiente > 0
                ? 'rgba(220, 38, 38, 0.14)'
                : 'color-mix(in srgb, var(--success) 14%, transparent)',
              color: saldoPendiente > 0 ? '#dc2626' : 'var(--success)',
            }}
          >
            <AlertCircle size={18} />
          </div>
        </div>

        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
              Efectividad de Recaudo
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text)]">
              {tasaRecaudo}%
            </div>
            <div className="mt-1.5 h-1.5 w-full max-w-[130px] overflow-hidden rounded-full bg-[var(--surface-3)]">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: 'var(--primary)' }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, tasaRecaudo)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
          <div
            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <CheckCircle2 size={18} />
          </div>
        </div>
      </div>

      {/* 2. Grid Principal Asimétrico: Evolución (7 cols PC) + Composición (5 cols PC) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Columna Izquierda: Evolución Mensual */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <BarChart3 size={16} className="text-[var(--primary)] shrink-0" />
                <span>Evolución Últimos 6 Meses</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                {fincaActivaNombre} · {modo === 'bruto' ? 'Ingresos mensuales consolidados' : 'Comisión estimada + menús admin'}
              </p>
            </div>

            {/* Toggle Facturación Bruta vs Ganancia Neta (siempre en 1 sola línea) */}
            <div className="inline-flex shrink-0 rounded-xl bg-[var(--surface)] border border-solid border-[var(--border)] p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setModo('bruto')}
                className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all active:scale-[0.98] cursor-pointer border border-solid ${
                  modo === 'bruto'
                    ? 'bg-[var(--surface-2)] text-[var(--primary)] border-[var(--border)] shadow-sm'
                    : 'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] border-transparent'
                }`}
              >
                Flujo Total
              </button>
              <button
                type="button"
                onClick={() => setModo('neto')}
                className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer border border-solid ${
                  modo === 'neto'
                    ? 'bg-[var(--surface-2)] text-[var(--accent)] border-[var(--border)] shadow-sm'
                    : 'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] border-transparent'
                }`}
              >
                <Sparkles size={12} className="shrink-0" />
                <span>Mi Ganancia</span>
              </button>
            </div>
          </div>

          {/* Leyenda HTML Externa Nítida */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--primary)] shrink-0" />
              <span className="text-[var(--text-muted)] font-medium">
                {modo === 'bruto' ? 'Alojamiento (Fincas)' : 'Comisión Alojamiento'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)] shrink-0" />
              <span className="text-[var(--text-muted)] font-medium">Alimentación (Admin)</span>
            </div>
            {modo === 'bruto' && haySaldoPendienteEnSerie && (
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-solid border-[#dc2626] shrink-0" />
                <span className="text-[var(--text-muted)] font-medium">Saldo Pendiente</span>
              </div>
            )}
          </div>

          {/* Gráfico Recharts ComposedChart con márgenes seguros para etiquetas de eje Y */}
          <div className="relative h-[245px] sm:h-[265px] w-full min-w-0">
            {!tieneMovimientoSerie && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div className="rounded-full border border-solid border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-muted)] shadow-sm">
                  Sin reservas registradas en los últimos 6 meses
                </div>
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 12, right: 12, left: 6, bottom: 4 }}>
                <defs>
                  <linearGradient id="gradAlojamiento" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.62} />
                  </linearGradient>
                  <linearGradient id="gradAlimentacion" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.65} />
                  </linearGradient>
                  <linearGradient id="gradSaldoArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#dc2626" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#dc2626" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="var(--border)"
                  strokeOpacity={0.75}
                />
                <XAxis
                  dataKey="mes"
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                  tickMargin={8}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickMargin={6}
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
                          <span>
                            {item.reservas} {item.reservas === 1 ? 'reserva registrada' : 'reservas registradas'}
                          </span>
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
                      maxBarSize={44}
                      animationDuration={650}
                    />
                    <Bar
                      dataKey="alimentacion"
                      name="Alimentación (Admin)"
                      stackId="ingresos"
                      fill="url(#gradAlimentacion)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                      animationDuration={750}
                    />
                    {haySaldoPendienteEnSerie && (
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
                    )}
                  </>
                ) : (
                  <>
                    <Bar
                      dataKey="comisionAlojamiento"
                      name="Comisión Alojamiento"
                      stackId="ganancia"
                      fill="url(#gradAlojamiento)"
                      radius={[0, 0, 4, 4]}
                      maxBarSize={44}
                      animationDuration={650}
                    />
                    <Bar
                      dataKey="alimentacion"
                      name="Menús & Gastronomía"
                      stackId="ganancia"
                      fill="url(#gradAlimentacion)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                      animationDuration={750}
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Columna Derecha: Composición de Cartera con Donut Hero */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <PieIcon size={16} className="text-[var(--accent)] shrink-0" />
              <span>Composición de Cartera</span>
            </div>
            <span className="rounded-full bg-[var(--surface)] border border-solid border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)] shrink-0">
              Periodo activo
            </span>
          </div>

          {/* Donut con Total Cartera centrado sin tocar el anillo */}
          <div className="relative h-[195px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutRenderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="66%"
                  outerRadius="92%"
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
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-8">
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

          {/* Desglose Limpio en Filas */}
          <div className="flex flex-col gap-2.5 mt-2">
            {donutItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-[var(--text)]">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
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
