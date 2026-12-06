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
 * - Utiliza Recharts (SVG nativo responsive) + Framer Motion a 60 FPS
 * - Estética Card Pro alineada a fincas-ui-ux (Dark & Light theme tokens)
 * - Paridad dual PC (panorámico) & Móvil (táctil >= 44px, cero overflow horizontal)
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
  periodoLabel = 'Este Mes',
  onVerHistoricoCompleto,
  onIrACotizaciones,
}) => {
  return (
    <section
      aria-label="Análisis Estadístico y Visualización del Negocio"
      className="relative w-full max-w-full overflow-hidden rounded-[var(--rad-md)] border border-solid border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-[var(--sh-md)] transition-colors duration-300"
    >
      {/* Luz ambiental sutil estilo Card Pro */}
      <div className="pointer-events-none absolute -top-28 -right-28 h-56 w-56 rounded-full bg-[var(--accent)]/6 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 h-56 w-56 rounded-full bg-[var(--primary)]/6 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-5 w-full min-w-0">
        {/* Cabecera Ejecutiva + Selector Segmentado Responsive */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-solid border-[var(--border)] pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="h-9 w-9 shrink-0 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center border border-solid border-[var(--primary)]/20">
                <Layers size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--text)] leading-snug">
                  Análisis Estadístico & Visualización del Negocio
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-[var(--text-muted)]">
                  <span>Datos en tiempo real · Supabase</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] border border-solid border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text)]">
                    <Filter size={11} className="text-[var(--primary)]" />
                    {fincaActivaNombre} · {periodoLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Selector de Pestañas Táctil (min-h-[44px]) */}
          <nav
            aria-label="Vistas de análisis"
            className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-2xl border border-solid border-[var(--border)] bg-[var(--surface-2)] p-1 w-full lg:w-auto"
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
                  className={`relative min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none border-solid ${
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--primary)] font-bold shadow-[var(--sh-sm)] border border-[var(--border)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)] border border-transparent'
                  }`}
                >
                  <span className="shrink-0">{tab.icon}</span>
                  <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
                  <span className="sm:hidden truncate">{tab.shortLabel}</span>
                </motion.button>
              );
            })}
          </nav>
        </header>

        {/* Contenido Animado por Pestaña */}
        <AnimatePresence mode="wait">
          {tabActiva === 'finanzas' && (
            <motion.div
              key="tab-finanzas"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="w-full min-w-0"
            >
              <FinanzasFlujoTab
                serieFinanzas={serieFinanzas}
                ingresosHospedaje={ingresosHospedaje}
                ingresosAlimentacion={ingresosAlimentacion}
                saldoPendiente={saldoPendiente}
                comisionBroker={comisionBroker}
                fincaActivaNombre={fincaActivaNombre}
                formatCOP={formatCOP}
                formatCompactCOP={formatCompactCOP}
              />
            </motion.div>
          )}

          {tabActiva === 'ocupacion' && (
            <motion.div
              key="tab-ocupacion"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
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
