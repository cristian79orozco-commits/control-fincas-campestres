import React from 'react';
import { motion } from 'framer-motion';
import { UtensilsCrossed, Users, Wallet, Sparkles, ArrowRight, Award } from 'lucide-react';
import type { ResumenAlimentacionAdmin } from '../../hooks/useAdminOverviewController';

interface DashboardMenusResumenProps {
  resumen: ResumenAlimentacionAdmin;
  fincaActivaNombre?: string;
  periodoLabel?: string;
  onAdministrarMenus: () => void;
  formatCOP: (v: number) => string;
}

/**
 * Módulo de Rendimiento Gastronómico & Top Menús (Capa Visual / Dumb UI).
 * Presenta métricas accionables (adopción de menú, proyección en cotizaciones y ranking de menús)
 * con paridad dual PC & Móvil sin duplicar el desglose financiero principal.
 */
export const DashboardMenusResumen: React.FC<DashboardMenusResumenProps> = ({
  resumen,
  fincaActivaNombre = 'Todas las fincas',
  periodoLabel = 'Histórico Completo',
  onAdministrarMenus,
  formatCOP,
}) => {
  const totalContratado = resumen.cobrado + resumen.porCobrar;
  const pctCobrado = totalContratado > 0 ? Math.round((resumen.cobrado / totalContratado) * 1000) / 10 : 100;
  const maxMenuIngresos = resumen.topMenus.reduce((m, item) => Math.max(m, item.ingresos), 0);

  return (
    <section
      aria-label="Gastronomía y Planes de Alimentación"
      className="relative w-full max-w-full overflow-hidden rounded-[var(--rad-md)] border border-solid border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-[var(--sh-md)]"
      style={{ borderLeft: '4px solid var(--accent)' }}
    >
      {/* Cabecera */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 w-full"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0 w-full sm:w-auto">
          <div
            className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center border border-solid"
            style={{
              background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
              borderColor: 'color-mix(in srgb, var(--accent) 28%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <UtensilsCrossed size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text)] leading-snug">
              Gastronomía & Planes de Alimentación
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 break-words">
              Gestión directa Admin (independiente del hospedaje) · {fincaActivaNombre} · {periodoLabel}
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onAdministrarMenus}
          whileTap={{ scale: 0.98 }}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-solid border-[var(--border)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--text)] inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer self-start sm:self-auto shrink-0"
        >
          <span>Administrar Menús</span>
          <ArrowRight size={14} />
        </motion.button>
      </div>

      {/* Contenido en 2 Columnas (PC) / Apilado (Móvil) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch w-full">
        {/* Columna Izquierda: Adopción, Caja Gastronómica y Proyección */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-3 content-start w-full min-w-0">
          {/* Card 1: Comensales & Tasa de Adopción */}
          <div className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Comensales & Adopción
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <span className="font-dashboard text-xl font-extrabold tabular-nums text-[var(--primary)]">
                  {resumen.comensales}
                </span>
                <span className="text-xs font-semibold text-[var(--text)]">comensales</span>
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                {resumen.reservasConMenu} de {resumen.reservasEfectivas}{' '}
                {resumen.reservasEfectivas === 1 ? 'estadía' : 'estadías'} contrataron menú ({resumen.tasaAdopcion}%)
              </div>
            </div>
            <div
              className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
              style={{
                background: 'color-mix(in srgb, var(--primary) 14%, transparent)',
                color: 'var(--primary)',
              }}
            >
              <Users size={18} />
            </div>
          </div>

          {/* Card 2: Caja Directa Admin (Recaudado vs Por Cobrar) */}
          <div className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-4 grid grid-cols-1 gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <Wallet size={13} className="text-[#16a34a]" />
                <span>Caja Gastronómica Admin</span>
              </div>
              <span className="rounded-full bg-[var(--surface)] border border-solid border-[var(--border)] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[var(--text-muted)]">
                {pctCobrado}% cobrado
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <div className="text-[11px] text-[var(--text-muted)]">Recaudado</div>
                <div className="font-dashboard text-base sm:text-lg font-extrabold tabular-nums text-[#16a34a] truncate">
                  {formatCOP(resumen.cobrado)}
                </div>
              </div>
              <div className="min-w-0 text-right">
                <div className="text-[11px] text-[var(--text-muted)]">Por Cobrar</div>
                <div
                  className="font-dashboard text-base sm:text-lg font-extrabold tabular-nums truncate"
                  style={{ color: resumen.porCobrar > 0 ? '#dc2626' : 'var(--text-muted)' }}
                >
                  {formatCOP(resumen.porCobrar)}
                </div>
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
              <motion.div
                className="h-full rounded-full bg-[#16a34a]"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, pctCobrado)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Card 3: Proyección en Cotizaciones */}
          <div className="w-full rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Proyección en Cotizaciones
              </div>
              <div className="mt-0.5 font-dashboard text-base sm:text-lg font-extrabold tabular-nums text-[var(--accent)] truncate">
                {formatCOP(resumen.proyeccionCotizaciones)}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                {resumen.proyeccionCotizaciones > 0
                  ? 'En cotizaciones activas por confirmar'
                  : 'Sin menús pendientes en cotizaciones'}
              </div>
            </div>
            <div
              className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center"
              style={{
                background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                color: 'var(--accent)',
              }}
            >
              <Sparkles size={18} />
            </div>
          </div>
        </div>

        {/* Columna Derecha: Top Menús Más Contratados */}
        <div className="lg:col-span-7 rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface-2)] p-4 sm:p-5 grid grid-cols-1 content-start gap-3 w-full min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <Award size={16} className="text-[var(--accent)] shrink-0" />
              <span>Menús Más Contratados</span>
            </div>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {resumen.topMenus.length > 0
                ? `Top ${resumen.topMenus.length} · ${formatCOP(resumen.totalContratado)} contratados`
                : 'Sin registros en el periodo'}
            </span>
          </div>

          {resumen.topMenus.length === 0 ? (
            <div className="w-full flex items-center justify-center text-center py-8 px-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                No hay planes de alimentación contratados para "{fincaActivaNombre}" en "{periodoLabel}".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 w-full">
              {resumen.topMenus.map((menu, idx) => {
                const barWidth = maxMenuIngresos > 0
                  ? Math.max(10, (menu.ingresos / maxMenuIngresos) * 100)
                  : 10;
                const isTop = idx === 0;

                return (
                  <div
                    key={menu.nombre}
                    className="w-full rounded-xl border border-solid border-[var(--border)] bg-[var(--surface)] p-3.5 grid grid-cols-1 gap-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 w-full">
                      <div className="flex items-start sm:items-center gap-2.5 min-w-0 w-full sm:w-auto">
                        <span
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold mt-0.5 sm:mt-0"
                          style={{
                            background: isTop
                              ? 'color-mix(in srgb, var(--accent) 18%, transparent)'
                              : 'var(--surface-2)',
                            color: isTop ? 'var(--accent)' : 'var(--text-muted)',
                          }}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[var(--text)] break-words">
                            {menu.nombre}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                            {menu.reservasCount} {menu.reservasCount === 1 ? 'reserva' : 'reservas'} · {menu.comensales} comensales
                          </div>
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between sm:block sm:text-right shrink-0 pl-8 sm:pl-0">
                        <div className="font-dashboard text-xs sm:text-sm font-extrabold tabular-nums text-[var(--text)]">
                          {formatCOP(menu.ingresos)}
                        </div>
                        <div
                          className="text-[11px] font-bold tabular-nums"
                          style={{ color: isTop ? 'var(--accent)' : 'var(--primary)' }}
                        >
                          {menu.porcentaje}% de menús
                        </div>
                      </div>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: isTop ? 'var(--accent)' : 'var(--primary)',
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
          )}
        </div>
      </div>
    </section>
  );
};
