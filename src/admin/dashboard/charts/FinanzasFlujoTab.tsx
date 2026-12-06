import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { motion } from 'framer-motion';
import { Wallet, AlertCircle, CheckCircle2, PieChart as PieIcon, Sparkles } from 'lucide-react';
import type { SerieMensualFinanzas } from '../../../utils/dashboardMetrics';
import { ChartGlassTooltip } from './ChartGlassTooltip';

interface FinanzasFlujoTabProps {
  serieFinanzas?: SerieMensualFinanzas;
  ingresosHospedaje: number;
  ingresosAlimentacion: number;
  saldoPendiente: number;
  comisionBroker?: number;
  fincaActivaNombre?: string;
  periodoLabel?: string;
  formatCOP: (v: number) => string;
  formatCompactCOP: (v: number) => string;
}

type ModoVisualizacionFinanzas = 'bruto' | 'neto';

/**
 * Vista Unificada de Finanzas & Flujo (Capa Visual / Dumb UI).
 * Centraliza toda la información financiera en un único Donut protagonista ("Composición de Cartera")
 * acompañado de su desglose ejecutivo y el switch Flujo Total / Mi Ganancia,
 * garantizando cero duplicidad gráfica y cero traslapes en PC y móvil.
 */
export const FinanzasFlujoTab: React.FC<FinanzasFlujoTabProps> = ({
  ingresosHospedaje,
  ingresosAlimentacion,
  saldoPendiente,
  comisionBroker = 0,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Histórico Completo',
  formatCOP,
  formatCompactCOP,
}) => {
  const [modo, setModo] = useState<ModoVisualizacionFinanzas>('bruto');

  const alojVal = Math.max(0, ingresosHospedaje);
  const alimVal = Math.max(0, ingresosAlimentacion);
  const pendVal = Math.max(0, saldoPendiente);
  const comisionVal = Math.max(0, comisionBroker);

  const totalRecaudado = alojVal + alimVal;
  const totalCartera = totalRecaudado + pendVal;
  const tasaRecaudo = totalCartera > 0 ? Math.round((totalRecaudado / totalCartera) * 1000) / 10 : 0;
  const gananciaNetaTotal = comisionVal + alimVal;

  const activeTotal = modo === 'bruto' ? totalCartera : gananciaNetaTotal;

  const breakdownItems = useMemo(() => {
    if (modo === 'neto') {
      const items = [
        {
          id: 'comision',
          name: 'Comisión Alojamiento (Broker)',
          value: comisionVal,
          color: 'var(--primary)',
        },
        {
          id: 'alimentacion',
          name: 'Menús & Gastronomía (Admin)',
          value: alimVal,
          color: 'var(--accent)',
        },
      ];
      return items.map((item) => ({
        ...item,
        pct: gananciaNetaTotal > 0 ? Math.round((item.value / gananciaNetaTotal) * 1000) / 10 : 0,
      }));
    }

    const items = [
      {
        id: 'alojamiento',
        name: 'Alojamiento (Propietarios)',
        value: alojVal,
        color: 'var(--primary)',
      },
      {
        id: 'alimentacion',
        name: 'Menús & Gastronomía (Admin)',
        value: alimVal,
        color: 'var(--accent)',
      },
      {
        id: 'pendiente',
        name: 'Saldos Pendientes por Cobrar',
        value: pendVal,
        color: '#dc2626',
      },
    ];

    const filtrados = items.filter((it) => it.id !== 'pendiente' || it.value > 0);
    return filtrados.map((item) => ({
      ...item,
      pct: totalCartera > 0 ? Math.round((item.value / totalCartera) * 1000) / 10 : 0,
    }));
  }, [modo, alojVal, alimVal, pendVal, comisionVal, totalCartera, gananciaNetaTotal]);

  const donutRenderData = useMemo(() => {
    if (activeTotal <= 0) {
      return [{ id: 'empty', name: 'Sin movimientos', value: 1, color: 'var(--surface-3)' }];
    }
    return breakdownItems.filter((d) => d.value > 0);
  }, [breakdownItems, activeTotal]);

  return (
    <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 grid grid-cols-1 gap-5 w-full min-w-0">
      {/* Cabecera Unificada + Switch Flujo Total / Mi Ganancia */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 w-full"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-start sm:items-center gap-2.5 min-w-0 w-full sm:w-auto">
          <div
            className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <PieIcon size={17} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-[var(--text)] leading-snug">
              {modo === 'bruto' ? 'Composición de Cartera y Cobros' : 'Composición de Tu Ganancia Neta'}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5 break-words">
              {fincaActivaNombre} · {periodoLabel}
            </div>
          </div>
        </div>

        {/* Toggle Flujo Total / Mi Ganancia */}
        <div className="inline-flex shrink-0 rounded-xl bg-[var(--surface)] border border-solid border-[var(--border)] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setModo('bruto')}
            className={`min-h-[44px] sm:min-h-[36px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all active:scale-[0.98] cursor-pointer border border-solid ${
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
            className={`min-h-[44px] sm:min-h-[36px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer border border-solid ${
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

      {/* Cuerpo Unificado: Donut Protagonista (Izquierda) + Resumen & Desglose (Derecha) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch w-full">
        {/* Columna Izquierda: Donut Protagonista sin traslape en el centro */}
        <div className="lg:col-span-5 flex items-center justify-center rounded-2xl border border-solid border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 w-full min-w-0">
          <div className="relative h-[220px] sm:h-[245px] w-full flex items-center justify-center">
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
                  paddingAngle={activeTotal > 0 ? 3 : 0}
                  cornerRadius={6}
                  stroke="none"
                  animationDuration={650}
                >
                  {donutRenderData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                {activeTotal > 0 && (
                  <Tooltip content={<ChartGlassTooltip formatValue={formatCOP} />} />
                )}
              </PieChart>
            </ResponsiveContainer>

            {/* Métrica Central Hero acotada para no tocar nunca el anillo */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center justify-center text-center max-w-[128px] sm:max-w-[146px] px-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] leading-tight">
                  {modo === 'bruto' ? 'Total Cartera' : 'Ganancia Neta'}
                </span>
                <span className="font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text)] leading-tight mt-0.5">
                  {formatCompactCOP(activeTotal)}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums leading-tight mt-0.5 truncate max-w-full">
                  {formatCOP(activeTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Cifras Clave + Desglose Proporcional */}
        <div className="lg:col-span-7 grid grid-cols-1 gap-3.5 content-center w-full min-w-0">
          {/* 2 Tarjetas de Estado (Recaudado + Pendiente/Efectividad) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <div className="w-full rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 flex items-center justify-between gap-3 min-w-0">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                  {modo === 'bruto' ? 'Recaudado en Periodo' : 'Tu Ganancia Estimada'}
                </div>
                <div className="mt-0.5 font-dashboard text-base sm:text-lg font-extrabold tabular-nums text-[var(--primary)] truncate">
                  {formatCOP(modo === 'bruto' ? totalRecaudado : gananciaNetaTotal)}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {modo === 'bruto' ? 'Alojamiento + Menús cobrados' : 'Comisión + Alimentación'}
                </div>
              </div>
              <div
                className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center"
                style={{
                  background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
                  color: 'var(--primary)',
                }}
              >
                <Wallet size={17} />
              </div>
            </div>

            <div className="w-full rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 flex items-center justify-between gap-3 min-w-0">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                  Pendiente · Efectividad
                </div>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                  <span
                    className="font-dashboard text-base sm:text-lg font-extrabold tabular-nums"
                    style={{ color: pendVal > 0 ? '#dc2626' : 'var(--success)' }}
                  >
                    {formatCOP(pendVal)}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums text-[var(--text-muted)]">
                    ({tasaRecaudo}% cobrado)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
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
                className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center"
                style={{
                  background: pendVal > 0
                    ? 'rgba(220, 38, 38, 0.14)'
                    : 'color-mix(in srgb, var(--success) 14%, transparent)',
                  color: pendVal > 0 ? '#dc2626' : 'var(--success)',
                }}
              >
                {pendVal > 0 ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
              </div>
            </div>
          </div>

          {/* Desglose del Donut con barras y wrap seguro en móvil */}
          <div className="grid grid-cols-1 gap-2.5 w-full">
            {breakdownItems.map((item) => (
              <div
                key={item.id}
                className="w-full rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-[var(--text)] break-words">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    <span className="font-dashboard font-extrabold tabular-nums text-[var(--text)]">
                      {formatCOP(item.value)}
                    </span>
                    <span className="rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--text-muted)]">
                      {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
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
