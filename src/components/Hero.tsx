import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Search,
  MapPinned,
  UtensilsCrossed,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Calendar,
  Users,
  Home,
  ChevronRight,
} from 'lucide-react';
import type {
  ContenidoSitio,
  Finca,
  HeroImagenPosicion,
  HeroImagenEstilo,
  HeroImagenContraste,
} from '../types';
import { useClientStore } from '../store/useClientStore';

interface HeroProps {
  totalFincas: number;
  disponibles: number;
  ocupadas: number;
  porcentajeOcupacion: number;
  onExploreClick: () => void;
  onMenusClick?: () => void;
  onVisualClick?: () => void;
  onPortalClick?: () => void;
  contenido?: ContenidoSitio;
  /** Props opcionales para la barra rápida de reserva del Hero (retrocompatibles) */
  fincas?: Finca[];
  onSelectFinca?: (fincaId: string) => void;
}

const OBJECT_POSITION_MAP: Record<HeroImagenPosicion, string> = {
  'top-left': '18% 18%',
  top: '50% 18%',
  'top-right': '82% 18%',
  left: '18% 50%',
  center: '50% 50%',
  right: '82% 50%',
  'bottom-left': '18% 82%',
  bottom: '50% 82%',
  'bottom-right': '82% 82%',
};

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function resolveHeroObjectPosition(pos?: HeroImagenPosicion): string {
  if (!pos) return '50% 50%';
  return OBJECT_POSITION_MAP[pos] || '50% 50%';
}

export const Hero: React.FC<HeroProps> = ({
  totalFincas,
  disponibles,
  ocupadas,
  porcentajeOcupacion,
  onExploreClick,
  onMenusClick,
  onVisualClick,
  onPortalClick: _onPortalClick,
  contenido,
  fincas,
  onSelectFinca,
}) => {
  const heroImagenUrl = (contenido?.hero_imagen_url || '').trim();
  const [imgError, setImgError] = useState(false);
  const [fincaElegidaId, setFincaElegidaId] = useState<string>('');
  const heroRef = useRef<HTMLElement | null>(null);

  // Selectores atómicos Zustand para sincronizar la barra rápida del Hero con el catálogo
  const fechaEntrada = useClientStore((s) => s.fechaEntrada);
  const setFechaEntrada = useClientStore((s) => s.setFechaEntrada);
  const fechaSalida = useClientStore((s) => s.fechaSalida);
  const setFechaSalida = useClientStore((s) => s.setFechaSalida);
  const personas = useClientStore((s) => s.personas);
  const setPersonas = useClientStore((s) => s.setPersonas);

  // Parallax + zoom suave al hacer scroll (60 FPS GPU-only)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.1]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '7%']);

  const fincasActivas = useMemo(
    () => (fincas || []).filter((f) => f.activo !== false),
    [fincas]
  );

  const hoyISO = useMemo(() => new Date().toISOString().split('T')[0], []);

  useEffect(() => {
    setImgError(false);
  }, [heroImagenUrl]);

  const handleDockAction = useCallback(() => {
    if (fincaElegidaId && onSelectFinca) {
      onSelectFinca(fincaElegidaId);
      return;
    }
    onExploreClick();
  }, [fincaElegidaId, onExploreClick, onSelectFinca]);

  if (contenido && contenido.hero_visible === false) {
    return null;
  }

  const eyebrow = contenido?.hero_eyebrow || 'Reserva directa sin comisiones';
  const titulo = contenido?.hero_titulo || 'Tu escapada campestre empieza aquí';
  const subtitulo =
    contenido?.hero_subtitulo ||
    'Elige la finca ideal en Santa Elena, consulta la disponibilidad en tiempo real en nuestro calendario y cotiza tu reserva instantáneamente por WhatsApp.';
  const ctaTexto = contenido?.hero_cta_texto || 'Explorar fincas disponibles';
  const ctaSecTexto = contenido?.hero_cta_secundario_texto;
  const mostrarMetricas = contenido?.hero_mostrar_metricas ?? true;
  const mostrarPasos = contenido?.hero_mostrar_pasos ?? true;
  const paso1 = contenido?.hero_paso_1 || 'Elige tus fechas';
  const paso2 = contenido?.hero_paso_2 || 'Consulta el calendario';
  const paso3 = contenido?.hero_paso_3 || 'Cotiza por WhatsApp';
  const badgeUbicacion = contenido?.hero_badge_ubicacion || 'Santa Elena, Valle del Cauca';

  const tieneImagen = Boolean(heroImagenUrl) && !imgError;
  const estiloImagen: HeroImagenEstilo = contenido?.hero_imagen_estilo || 'inmersiva';
  const posicionImagen: HeroImagenPosicion = contenido?.hero_imagen_posicion || 'center';
  const contrasteImagen: HeroImagenContraste = contenido?.hero_imagen_contraste || 'medio';
  const objectPosition = resolveHeroObjectPosition(posicionImagen);

  const cardClasses = [
    'hero-card',
    tieneImagen ? 'hero-card--with-image' : '',
    tieneImagen ? `hero-card--style-${estiloImagen}` : '',
    tieneImagen ? `hero-card--contrast-${contrasteImagen}` : '',
    tieneImagen && !mostrarMetricas ? 'hero-card--editorial' : '',
    tieneImagen && estiloImagen === 'inmersiva' ? 'hero-card--with-dock' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.section
      ref={heroRef}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: LUXURY_EASE }}
      className={`hero w-full max-w-full overflow-x-hidden${
        tieneImagen && estiloImagen === 'inmersiva' ? ' hero--inmersiva' : ''
      }`}
    >
      <div className={cardClasses}>
        {/* Luz ambiental decorativa sutil */}
        <div className="hero-ambient-glow" aria-hidden="true" />

        {/* MODO INMERSIVO / PANORÁMICO: Capa de fondo con difuminación suave y transición zoom/parallax */}
        {tieneImagen && estiloImagen !== 'vitrina' && (
          <div className="hero-media-wrap" aria-hidden="true">
            <motion.img
              src={heroImagenUrl}
              alt=""
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              initial={{ scale: 1.07, opacity: 0.72 }}
              animate={{ scale: 1.01, opacity: 1 }}
              transition={{ duration: 1.05, ease: LUXURY_EASE }}
              style={{
                objectPosition,
                scale: bgScale,
                y: bgY,
                willChange: 'transform',
              }}
              className="hero-media-img"
            />
            <div className="hero-media-fade" />
            {!mostrarMetricas && badgeUbicacion && estiloImagen === 'panoramica' && (
              <div className="hero-location-pill">
                <MapPinned size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>{badgeUbicacion}</span>
              </div>
            )}
          </div>
        )}

        {/* Columna Izquierda: Contenido Editorial y CTAs con entrada escalonada */}
        <div className="hero-content">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: LUXURY_EASE }}
            className="hero-badges-row"
          >
            <span className="hero-eyebrow">
              <Sparkles size={13} className="hero-eyebrow-icon" /> {eyebrow}
            </span>

            {badgeUbicacion && (
              <span
                className={`hero-location-inline${
                  tieneImagen && estiloImagen === 'vitrina' ? ' hero-location-inline--hide-mobile' : ''
                }`}
              >
                <MapPinned size={12} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>{badgeUbicacion}</span>
              </span>
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: LUXURY_EASE }}
            className="hero-title"
          >
            {titulo}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: LUXURY_EASE }}
            className="hero-desc"
          >
            {subtitulo}
          </motion.p>

          {/* Botones de Acción Rápida (táctiles 44px+, paridad PC y Mobile) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: LUXURY_EASE }}
            className="hero-ctas hero-ctas--balanced"
          >
            <button
              type="button"
              className="btn btn-primary hero-cta-btn min-h-[44px] active:scale-[0.98]"
              onClick={onExploreClick}
            >
              <Search size={16} />
              <span>{ctaTexto}</span>
            </button>

            {onVisualClick && (
              <button
                type="button"
                className="btn btn-outline hero-cta-btn hero-cta-btn--secondary min-h-[44px] active:scale-[0.98]"
                onClick={onVisualClick}
              >
                <TrendingUp size={16} />
                <span>Análisis & Presupuesto</span>
              </button>
            )}

            {ctaSecTexto && onMenusClick && (
              <button
                type="button"
                className="btn btn-outline hero-cta-btn hero-cta-btn--secondary min-h-[44px] active:scale-[0.98]"
                onClick={onMenusClick}
              >
                <UtensilsCrossed size={16} />
                <span>{ctaSecTexto}</span>
              </button>
            )}
          </motion.div>

          {tieneImagen && estiloImagen === 'inmersiva' && !mostrarMetricas && badgeUbicacion && (
            <div className="hero-inmersiva-location">
              <MapPinned size={13} />
              <span>{badgeUbicacion}</span>
            </div>
          )}
        </div>

        {/* MODO VITRINA EDITORIAL: Marco fotográfico con difuminación suave perimetral y transición zoom */}
        {tieneImagen && estiloImagen === 'vitrina' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease: LUXURY_EASE }}
            className="hero-showcase-frame"
          >
            <motion.img
              src={heroImagenUrl}
              alt={badgeUbicacion ? `Vista campestre en ${badgeUbicacion}` : 'Finca campestre destacada'}
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              className="hero-showcase-img"
              style={{ objectPosition, scale: bgScale }}
            />
            <div className="hero-showcase-vignette" aria-hidden="true" />

            <div className="hero-showcase-overlay">
              {disponibles > 0 && (
                <span className="hero-showcase-chip hero-showcase-chip--avail">
                  <span className="hero-live-dot" />
                  {disponibles} {disponibles === 1 ? 'finca libre hoy' : 'fincas libres hoy'}
                </span>
              )}

              {badgeUbicacion && (
                <span className="hero-showcase-chip hero-showcase-chip--loc">
                  <MapPinned size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span>{badgeUbicacion}</span>
                </span>
              )}
            </div>
          </motion.div>
        )}

        {/* Panel de Métricas en Vivo */}
        {mostrarMetricas && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: LUXURY_EASE }}
            className={`hero-status-panel${
              tieneImagen && estiloImagen !== 'inmersiva' ? ' hero-status-panel--dock' : ''
            }`}
          >
            <div className="hero-status-header">
              <span className="hero-status-title">
                <CheckCircle2 size={18} style={{ color: 'var(--success)' }} /> Disponibilidad en Vivo
              </span>
              <span className="status-badge s-avail" style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>
                Sistema Operativo
              </span>
            </div>

            <div className="hero-metrics">
              <div className="metric-card">
                <div className="metric-val">{totalFincas}</div>
                <div className="metric-lbl">Fincas activas</div>
              </div>
              <div className="metric-card">
                <div className="metric-val" style={{ color: 'var(--success)' }}>
                  {disponibles}
                </div>
                <div className="metric-lbl">Disponibles hoy</div>
              </div>
              <div className="metric-card">
                <div className="metric-val" style={{ color: 'var(--danger)' }}>
                  {ocupadas}
                </div>
                <div className="metric-lbl">Ocupadas ahora</div>
              </div>
            </div>

            <div className="occ-bar-wrap">
              <div className="occ-bar-meta">
                <span className="text-muted">Demanda actual:</span>
                <span style={{ fontWeight: 800, color: 'var(--primary)' }}>
                  {porcentajeOcupacion}% ocupación
                </span>
              </div>
              <div className="occ-bar-bg">
                <div
                  className="occ-bar-fill"
                  style={{ width: `${porcentajeOcupacion}%` }}
                />
              </div>
            </div>

            {mostrarPasos && (
              <div className="steps-row">
                <div className="step-pill">
                  <span>1.</span> {paso1}
                </div>
                <div className="step-pill">
                  <span>2.</span> {paso2}
                </div>
                <div className="step-pill">
                  <span>3.</span> {paso3}
                </div>
              </div>
            )}

            <p className="hero-status-foot">
              <MapPinned size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span>Verificado en tiempo real · {badgeUbicacion}</span>
            </p>
          </motion.div>
        )}
      </div>

      {/* BARRA FLOTANTE DE RESERVA RÁPIDA (Estilo Resort / Pill Dock superpuesta al borde inferior del Hero) */}
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.28, ease: LUXURY_EASE }}
        className="hero-quick-dock"
        role="search"
        aria-label="Buscador rápido de disponibilidad y reservas"
      >
        <div className="hero-quick-dock-field hero-quick-dock-field--finca">
          <label htmlFor="hero-dock-finca" className="hero-quick-dock-label">
            <Home size={13} style={{ color: 'var(--primary)' }} />
            <span>Propiedad</span>
          </label>
          <select
            id="hero-dock-finca"
            value={fincaElegidaId}
            onChange={(e) => setFincaElegidaId(e.target.value)}
            className="hero-quick-dock-control text-base md:text-sm"
          >
            <option value="">Seleccionar una finca (Todas)</option>
            {fincasActivas.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre} · Hasta {f.capacidad} pers.
              </option>
            ))}
          </select>
        </div>

        <div className="hero-quick-dock-divider" aria-hidden="true" />

        <div className="hero-quick-dock-dates">
          <div className="hero-quick-dock-field">
            <label htmlFor="hero-dock-entrada" className="hero-quick-dock-label">
              <Calendar size={12} style={{ color: 'var(--primary)' }} />
              <span>Entrada</span>
            </label>
            <input
              id="hero-dock-entrada"
              type="date"
              min={hoyISO}
              value={fechaEntrada}
              onChange={(e) => {
                const val = e.target.value;
                setFechaEntrada(val);
                if (fechaSalida && val && fechaSalida < val) {
                  setFechaSalida(val);
                }
              }}
              className="hero-quick-dock-control text-base md:text-sm"
            />
          </div>

          <span className="hero-quick-dock-arrow" aria-hidden="true">
            <ChevronRight size={16} />
          </span>

          <div className="hero-quick-dock-field">
            <label htmlFor="hero-dock-salida" className="hero-quick-dock-label">
              <Calendar size={12} style={{ color: 'var(--accent)' }} />
              <span>Salida</span>
            </label>
            <input
              id="hero-dock-salida"
              type="date"
              min={fechaEntrada || hoyISO}
              value={fechaSalida}
              onChange={(e) => setFechaSalida(e.target.value)}
              className="hero-quick-dock-control text-base md:text-sm"
            />
          </div>
        </div>

        <div className="hero-quick-dock-divider" aria-hidden="true" />

        <div className="hero-quick-dock-field hero-quick-dock-field--guests">
          <label htmlFor="hero-dock-personas" className="hero-quick-dock-label">
            <Users size={12} style={{ color: 'var(--primary)' }} />
            <span>Huéspedes</span>
          </label>
          <select
            id="hero-dock-personas"
            value={personas}
            onChange={(e) => setPersonas(e.target.value)}
            className="hero-quick-dock-control text-base md:text-sm"
          >
            <option value="">Cualquier grupo</option>
            <option value="Hasta 10">Hasta 10 pers.</option>
            <option value="10 – 20">10 – 20 pers.</option>
            <option value="20 – 40">20 – 40 pers.</option>
            <option value="Más de 40">Más de 40 pers.</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleDockAction}
          className="hero-quick-dock-cta min-h-[46px] active:scale-[0.98]"
        >
          <span>{fincaElegidaId ? 'COTIZAR FINCA' : 'RESERVAR AHORA'}</span>
        </button>
      </motion.div>
    </motion.section>
  );
};
