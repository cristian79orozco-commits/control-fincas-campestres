import React from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  ClipboardList,
  RotateCcw,
  RefreshCw,
  Bell,
  BellRing,
  Receipt,
  ChevronRight,
} from 'lucide-react';
import type { Finca, Cliente, CotizacionDB, Reserva, AdminSection, Menu as MenuType } from '../../types';
import { DashboardCharts } from './DashboardCharts';
import { DashboardBrokerComisiones } from './DashboardBrokerComisiones';
import { DashboardRadarLlegadas } from './DashboardRadarLlegadas';
import { DashboardAlertaCompras } from './DashboardAlertaCompras';
import { DashboardMenusResumen } from './DashboardMenusResumen';
import { useAdminOverviewController } from './useAdminOverviewController';

export interface AdminDashboardOverviewProps {
  fincas?: Finca[];
  reservas?: Reserva[];
  cotizaciones?: CotizacionDB[];
  clientes?: Cliente[];
  menus?: MenuType[];
  metricasReservas?: { total: number; activas: number; llegasHoy: number; salenHoy: number };
  navigateTo: (section: AdminSection) => void;
  userEmail?: string | null;
  onGuardarReserva?: (datos: Partial<Reserva>) => Promise<{ success: boolean; id?: string; error?: string }>;
}

/**
 * Capa Visual (Dumb UI) del Dashboard Ejecutivo del Administrador / Broker
 * Sigue estrictamente la arquitectura de 4 capas y pautas de fincas-ui-ux:
 * - Cero lógica de negocio o queries directas en JSX
 * - Toda la lógica, memoización de métricas y cálculos residen en useAdminOverviewController
 * - Renderizado óptimo a 60 FPS con componentes compactos de alto impacto
 * - Paridad dual estricta para PC (escritorio) y Dispositivos Móviles
 */
export const AdminDashboardOverview: React.FC<AdminDashboardOverviewProps> = (props) => {
  const {
    periodo,
    fincaId,
    tabActiva,
    filtrosModificados,
    periodosOpciones,
    fincas,
    fechaHoyLegible,
    sincronizando,
    metricas,
    serieFinanzas,
    rendimientoFincas,
    embudoCotizaciones,
    comisionBrokerFiltrada,
    fincaActivaNombre,
    periodoLabel,
    resumenAlimentacion,

    // Flujo especializado del Broker
    resumenComisiones,
    alertasComisionesPendientes,
    radarLlegadas,
    alertasComprasAlimentacion,
    notifPermiso,
    sonidoActivo,

    // Handlers
    handleSincronizarEnVivo,
    handleCambiarPeriodo,
    handleCambiarFinca,
    handleCambiarTab,
    handleResetFiltros,
    handleMarcarComisionCobrada,
    handleMarcarComprasAlimentacion,
    handleCobrarComisionWhatsApp,
    handleActivarNotificacionesMaster,
    navigateTo,
    formatCOP,
  } = useAdminOverviewController(props);

  return (
    <div style={{ display: 'grid', gap: '1.15rem', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* ===== 1. BARRA DE CONTROL EJECUTIVO & BOTÓN MAESTRO DE ALERTAS ===== */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="panel dashboard-glass-panel"
        style={{
          padding: '1.05rem 1.35rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.85rem',
          borderLeft: '4px solid var(--primary)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.22rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
              Consola del Administrador
            </span>
            <div
              className="dashboard-glow-badge"
              style={{
                background: 'color-mix(in srgb, #16a34a 12%, transparent)',
                color: '#16a34a',
                border: '1px solid color-mix(in srgb, #16a34a 25%, transparent)',
              }}
            >
              <span className="dashboard-pulse-dot" />
              <span>En vivo · Supabase</span>
            </div>
          </div>
          <div className="text-xs text-muted" style={{ textTransform: 'capitalize', marginTop: '0.2rem' }}>
            {fechaHoyLegible} · Control Comercial & Flujo de Comisiones
          </div>
        </div>

        {/* Botón Maestro Unificado de Alertas PC + Filtros */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', width: '100%', maxWidth: '100%' }}>
          {/* BOTÓN MAESTRO UNIFICADO DE ALERTAS & SONIDO NATIVO EN PC */}
          <motion.button
            type="button"
            className="btn btn-sm"
            onClick={handleActivarNotificacionesMaster}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            title={
              notifPermiso === 'granted' && sonidoActivo
                ? 'Alertas en Windows y sonido profesional activas. Clic para probar timbre.'
                : 'Activar notificaciones nativas en Windows y sonido profesional incluso minimizado.'
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              fontWeight: 700,
              fontSize: '0.78rem',
              padding: '0.45rem 0.85rem',
              minHeight: '44px',
              borderRadius: '8px',
              cursor: 'pointer',
              background:
                notifPermiso === 'granted' && sonidoActivo
                  ? 'color-mix(in srgb, #16a34a 16%, transparent)'
                  : 'color-mix(in srgb, var(--primary) 18%, transparent)',
              color:
                notifPermiso === 'granted' && sonidoActivo
                  ? '#16a34a'
                  : 'var(--primary)',
              border: `1px solid ${
                notifPermiso === 'granted' && sonidoActivo
                  ? 'color-mix(in srgb, #16a34a 35%, transparent)'
                  : 'color-mix(in srgb, var(--primary) 40%, transparent)'
              }`,
            }}
          >
            {notifPermiso === 'granted' && sonidoActivo ? (
              <>
                <BellRing size={15} className="animate-pulse" />
                <span>Alertas PC: Activas 🔊</span>
              </>
            ) : (
              <>
                <Bell size={15} />
                <span>Activar Alertas PC & Sonido</span>
              </>
            )}
          </motion.button>

          {/* Botón Actualizar */}
          <motion.button
            type="button"
            className="btn btn-sm"
            onClick={handleSincronizarEnVivo}
            disabled={sincronizando}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontWeight: 600,
              fontSize: '0.78rem',
              padding: '0.45rem 0.75rem',
              minHeight: '44px',
            }}
            title="Recargar datos directamente desde Supabase en tiempo real"
          >
            <RefreshCw size={13} className={sincronizando ? 'animate-spin' : ''} />
            <span>{sincronizando ? 'Sincronizando…' : 'Actualizar'}</span>
          </motion.button>

          {/* Selector de periodo */}
          <div style={{ display: 'inline-flex', flexWrap: 'wrap', maxWidth: '100%', background: 'var(--surface-2)', padding: '0.2rem', borderRadius: '8px', gap: '0.15rem' }}>
            {periodosOpciones.map((p) => {
              const isActive = periodo === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleCambiarPeriodo(p.id)}
                  style={{
                    background: isActive ? 'var(--surface)' : 'transparent',
                    color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.76rem',
                    padding: '0.35rem 0.65rem',
                    minHeight: '38px',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Selector de finca */}
          <select
            value={fincaId}
            onChange={(e) => handleCambiarFinca(e.target.value)}
            className="text-base md:text-sm"
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontWeight: 500,
              cursor: 'pointer',
              outline: 'none',
              maxWidth: '100%',
              flex: '1 1 min(100%, 200px)',
              minHeight: '44px',
            }}
          >
            <option value="todas">Todas las Fincas ({fincas.length})</option>
            {fincas.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre}
              </option>
            ))}
          </select>

          {filtrosModificados && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleResetFiltros}
              title="Restablecer filtros"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.78rem', minHeight: '44px' }}
            >
              <RotateCcw size={12} /> Limpiar
            </button>
          )}
        </div>
      </motion.div>

      {/* ===== 2. OPERACIÓN URGENTE: COMPRAS 72H & RADAR DE LLEGADAS ===== */}
      <DashboardAlertaCompras
        alertas={alertasComprasAlimentacion}
        onMarcarCompras={handleMarcarComprasAlimentacion}
      />

      <DashboardRadarLlegadas
        radarLlegadas={radarLlegadas}
        onVerTodasReservas={() => navigateTo('reservas')}
        formatCOP={formatCOP}
      />

      {/* ===== 3. MÓDULO EXCLUSIVO DEL BROKER: COMISIONES & COBRO A PROPIETARIOS ===== */}
      <DashboardBrokerComisiones
        resumen={resumenComisiones}
        alertas={alertasComisionesPendientes}
        onCobrarWhatsApp={handleCobrarComisionWhatsApp}
        onMarcarCobrada={handleMarcarComisionCobrada}
        formatCOP={formatCOP}
      />

      {/* ===== 4. TIRA OPERATIVA COMPACTA (SIN DUPLICAR INGRESOS/SALDOS DEL GRÁFICO) ===== */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full"
      >
        {/* Reservas Activas */}
        <motion.button
          type="button"
          onClick={() => navigateTo('reservas')}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          title="Ver listado de reservas"
          className="text-left rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--sh-sm)] flex items-center justify-between gap-3 transition-colors hover:border-[var(--primary)] cursor-pointer min-w-0"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] truncate">
              Reservas Activas
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-dashboard text-xl font-extrabold tabular-nums text-[var(--primary)]">
                {metricas.reservasActivas}
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums truncate">
                de {metricas.reservasTotal} totales
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                color: 'var(--primary)',
              }}
            >
              <ClipboardList size={17} />
            </div>
            <ChevronRight size={15} className="text-[var(--text-muted)]" />
          </div>
        </motion.button>

        {/* Cotizaciones en Negociación */}
        <motion.button
          type="button"
          onClick={() => navigateTo('cotizaciones')}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          title="Ver cotizaciones en negociación"
          className="text-left rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--sh-sm)] flex items-center justify-between gap-3 transition-colors hover:border-[var(--accent)] cursor-pointer min-w-0"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] truncate">
              Cotizaciones Activas
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-dashboard text-xl font-extrabold tabular-nums text-[var(--accent)]">
                {metricas.cotizacionesPendientes}
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums truncate">
                {metricas.tasaConversionCotizaciones}% conversión
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'color-mix(in srgb, var(--accent) 15%, transparent)',
                color: 'var(--accent)',
              }}
            >
              <FileText size={17} />
            </div>
            <ChevronRight size={15} className="text-[var(--text-muted)]" />
          </div>
        </motion.button>

        {/* Ticket Promedio por Estadía */}
        <div className="rounded-[var(--rad-sm)] border border-solid border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[var(--sh-sm)] flex items-center justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] truncate">
              Ticket Promedio / Estadía
            </div>
            <div className="mt-0.5 font-dashboard text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text)] truncate">
              {formatCOP(metricas.ticketPromedio)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] tabular-nums truncate">
              {metricas.totalHuespedes} huéspedes atendidos
            </div>
          </div>
          <div
            className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center"
            style={{
              background: 'var(--surface-2)',
              color: 'var(--text)',
            }}
          >
            <Receipt size={17} />
          </div>
        </div>
      </motion.div>

      {/* ===== 5. SECCIÓN DE VISUALIZACIÓN UNIFICADA (ANÁLISIS & RESUMEN) ===== */}
      <DashboardCharts
        serieFinanzas={serieFinanzas}
        rendimientoFincas={rendimientoFincas}
        embudoCotizaciones={embudoCotizaciones}
        ingresosHospedaje={metricas.ingresosHospedaje}
        ingresosAlimentacion={metricas.ingresosAlimentacionAdmin}
        saldoPendiente={metricas.totalSaldoPendiente}
        tabActiva={tabActiva}
        onCambiarTab={handleCambiarTab}
        comisionBroker={comisionBrokerFiltrada}
        fincaActivaNombre={fincaActivaNombre}
        periodoLabel={periodoLabel}
        onVerHistoricoCompleto={() => handleCambiarPeriodo('todos')}
        onIrACotizaciones={() => navigateTo('cotizaciones')}
      />

      {/* ===== 6. SECCIÓN ESPECIALIZADA: GASTRONOMÍA & TOP MENÚS (ADMIN) ===== */}
      <DashboardMenusResumen
        resumen={resumenAlimentacion}
        fincaActivaNombre={fincaActivaNombre}
        periodoLabel={periodoLabel}
        onAdministrarMenus={() => navigateTo('menus')}
        formatCOP={formatCOP}
      />
    </div>
  );
};
