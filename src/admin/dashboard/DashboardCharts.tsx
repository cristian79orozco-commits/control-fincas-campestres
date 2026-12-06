import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Building2, Target, Layers, Filter } from 'lucide-react';
import type {
  SerieMensualFinanzas,
  RendimientoFincaItem,
  EmbudoCotizacionesData,
} from '../../utils/dashboardMetrics';
import { FinanzasFlujoTab } from './charts/FinanzasFlujoTab';
import { DemandaFincasTab } from './charts/DemandaFincasTab';
import { EmbudoCotizacionesTab } from './charts/EmbudoCotizacionesTab';

export interface DashboardChartsProps {
  serieFinanzas?: SerieMensualFinanzas;
  rendimientoFincas?: RendimientoFincaItem[];
  embudoCotizaciones?: EmbudoCotizacionesData;
  ingresosHospedaje?: number;
  ingresosAlimentacion?: number;
  saldoPendiente?: number;
  tabActiva: 'finanzas' | 'ocupacion' | 'embudo';
  onCambiarTab: (tab: 'finanzas' | 'ocupacion' | 'embudo') => void;
  // Props opcionales para enriquecimiento contextual (100% retrocompatibles)
  comisionBroker?: number;
  fincaActivaNombre?: string;
  periodoLabel?: string;
  onVerHistoricoCompleto?: () => void;
  onIrACotizaciones?: () => void;
}

function formatCOP(v: number): string {
  const num = typeof v === 'number' && !isNaN(v) ? v : 0;
  return '$' + Math.round(num).toLocaleString('es-CO');
}

function formatCompactCOP(v: number): string {
  const num = typeof v === 'number' && !isNaN(v) ? v : 0;
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${Math.round(num / 1_000)}k`;
  return `$${Math.round(num)}`;
}

const TABS: {
  id: 'finanzas' | 'ocupacion' | 'embudo';
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'finanzas',
    label: 'Finanzas & Flujo',
    shortLabel: 'Finanzas',
    icon: <TrendingUp size={15} />,
  },
  {
    id: 'ocupacion',
    label: 'Demanda por Finca',
    shortLabel: 'Fincas',
    icon: <Building2 size={15} />,
  },
  {
    id: 'embudo',
    label: 'Embudo Comercial',
    shortLabel: 'Embudo',
    icon: <Target size={15} />,
  },
];

/**
 * Módulo de Análisis Estadístico & Visualización del Negocio (Capa Visual / Dumb UI)
 * - Resumido a lo esencial para lectura inmediata del administrador
 * - Recharts (SVG responsive) + Framer Motion a 60 FPS
 * - Paridad dual PC & Móvil sin desbordamientos ni recortes de ejes
 */
export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  serieFinanzas = { labels: [], alojamiento: [], alimentacion: [], saldosPendientes: [] },
  rendimientoFincas = [],
  embudoCotizaciones = { labels: [], data: [], porcentajes: [], total: 0, tasaConversion: 0 },
  ingresosHospedaje = 0,
  ingresosAlimentacion = 0,
  saldoPendiente = 0,
  tabActiva,
  onCambiarTab,
  comisionBroker = 0,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Histórico Completo',
  onVerHistoricoCompleto,
  onIrACotizaciones,
}) => {
  return (
    <section
      aria-label="Análisis Estadístico y Visualización del Negocio"
      className="relative w-full max-w-full overflow-hidden rounded-[var(--rad-md)] border border-solid border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-[var(--sh-md)] transition-colors duration-300"
    >
      {/* Luz ambiental sutil compatible con Dark & Light */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full blur-3xl"
        style={{ background: 'color-mix(in srgb, var(--accent) 7%, transparent)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full blur-3xl"
        style={{ background: 'color-mix(in srgb, var(--primary) 7%, transparent)' }}
      />

      <div className="relative z-10 grid grid-cols-1 gap-5 w-full min-w-0">
        {/* Cabecera Ejecutiva + Selector Segmentado Responsive (sin borde lateral/superior accidental) */}
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 w-full"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0 w-full lg:w-auto">
            <div
              className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center border border-solid"
              style={{
                background: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                borderColor: 'color-mix(in srgb, var(--primary) 24%, transparent)',
                color: 'var(--primary)',
              }}
            >
              <Layers size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--text)] leading-snug">
                Análisis & Resumen del Negocio
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[var(--text-muted)]">
                <span>Resumen ejecutivo en tiempo real</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] border border-solid border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text)]">
                  <Filter size={11} className="text-[var(--primary)] shrink-0" />
                  <span className="truncate max-w-[200px] sm:max-w-none">
                    {fincaActivaNombre} · {periodoLabel}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Selector de Pestañas Táctil (min-h-[44px], sin cortes de texto) */}
          <nav
            aria-label="Vistas de análisis"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-2xl border border-solid border-[var(--border)] bg-[var(--surface-2)] p-1 w-full lg:w-auto shrink-0"
          >
            {TABS.map((tab) => {
              const isActive = tabActiva === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => onCambiarTab(tab.id)}
                  whileTap={{ scale: 0.98 }}
                  aria-pressed={isActive}
                  className={`relative min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none border border-solid whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--primary)] font-bold shadow-[var(--sh-sm)] border-[var(--border)]'
                      : 'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] border-transparent'
                  }`}
                >
                  <span className="shrink-0">{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Contenido Animado por Pestaña */}
        <AnimatePresence mode="wait">
          {tabActiva === 'finanzas' && (
            <motion.div
              key="tab-finanzas"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full min-w-0"
            >
              <FinanzasFlujoTab
                serieFinanzas={serieFinanzas}
                ingresosHospedaje={ingresosHospedaje}
                ingresosAlimentacion={ingresosAlimentacion}
                saldoPendiente={saldoPendiente}
                comisionBroker={comisionBroker}
                fincaActivaNombre={fincaActivaNombre}
                periodoLabel={periodoLabel}
                formatCOP={formatCOP}
                formatCompactCOP={formatCompactCOP}
              />
            </motion.div>
          )}

          {tabActiva === 'ocupacion' && (
            <motion.div
              key="tab-ocupacion"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full min-w-0"
            >
              <DemandaFincasTab
                rendimientoFincas={rendimientoFincas}
                fincaActivaNombre={fincaActivaNombre}
                periodoLabel={periodoLabel}
                onVerHistoricoCompleto={onVerHistoricoCompleto}
                formatCOP={formatCOP}
                formatCompactCOP={formatCompactCOP}
              />
            </motion.div>
          )}

          {tabActiva === 'embudo' && (
            <motion.div
              key="tab-embudo"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full min-w-0"
            >
              <EmbudoCotizacionesTab
                embudoCotizaciones={embudoCotizaciones}
                fincaActivaNombre={fincaActivaNombre}
                periodoLabel={periodoLabel}
                onIrACotizaciones={onIrACotizaciones}
                formatCOP={formatCOP}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
