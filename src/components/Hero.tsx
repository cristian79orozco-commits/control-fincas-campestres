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
import { CONTENIDO_SITIO_DEFAULT } from '../services/contenidoSitio';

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

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 899px)');
    const handleMq = (e: MediaQueryListEvent | MediaQueryList) => setIsMobileViewport(e.matches);
    handleMq(mq);
    mq.addEventListener('change', handleMq);
    return () => mq.removeEventListener('change', handleMq);
  }, []);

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
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.12]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);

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

  const resolverTextoHero = (valor: string | null | undefined, predeterminado: string): string => {
    if (!contenido || valor === undefined) return predeterminado;
    return (valor ?? '').trim();
  };

  const eyebrow = resolverTextoHero(contenido?.hero_eyebrow, CONTENIDO_SITIO_DEFAULT.hero_eyebrow);
  const titulo = resolverTextoHero(contenido?.hero_titulo, CONTENIDO_SITIO_DEFAULT.hero_titulo);
  const subtitulo = resolverTextoHero(contenido?.hero_subtitulo, CONTENIDO_SITIO_DEFAULT.hero_subtitulo);
  const ctaTexto = resolverTextoHero(contenido?.hero_cta_texto, CONTENIDO_SITIO_DEFAULT.hero_cta_texto);
  const ctaPresupuestoTexto = resolverTextoHero(
    contenido?.hero_cta_presupuesto_texto,
    CONTENIDO_SITIO_DEFAULT.hero_cta_presupuesto_texto || 'Presupuesto'
  );
  const ctaSecTexto = resolverTextoHero(
    contenido?.hero_cta_secundario_texto,
    CONTENIDO_SITIO_DEFAULT.hero_cta_secundario_texto
  );
  const mostrarMetricas = contenido?.hero_mostrar_metricas ?? true;
  const mostrarPasos = contenido?.hero_mostrar_pasos ?? true;
  const paso1 = resolverTextoHero(contenido?.hero_paso_1, CONTENIDO_SITIO_DEFAULT.hero_paso_1);
  const paso2 = resolverTextoHero(contenido?.hero_paso_2, CONTENIDO_SITIO_DEFAULT.hero_paso_2);
  const paso3 = resolverTextoHero(contenido?.hero_paso_3, CONTENIDO_SITIO_DEFAULT.hero_paso_3);
  const pasosActivos = [paso1, paso2, paso3].filter(Boolean);
  const badgeUbicacion = resolverTextoHero(
    contenido?.hero_badge_ubicacion,
    CONTENIDO_SITIO_DEFAULT.hero_badge_ubicacion || ''
  );

  const tieneBadges = Boolean(eyebrow || badgeUbicacion);
  const tieneCtaPrimario = Boolean(ctaTexto);
  const tieneCtaPresupuesto = Boolean(ctaPresupuestoTexto && onVisualClick);
  const tieneCtaSecundario = Boolean(ctaSecTexto && onMenusClick);
  const tieneAlgunaCta = tieneCtaPrimario || tieneCtaPresupuesto || tieneCtaSecundario;
  const tieneContenidoEditorial = tieneBadges || Boolean(titulo) || Boolean(subtitulo) || tieneAlgunaCta;

  const tieneImagen = Boolean(heroImagenUrl) && !imgError;
  // Garantizamos vista panorámica de lado a lado (full-bleed) cuando hay imagen,
  // conservando 'panoramica' si fue elegida explícitamente.
  const rawEstilo = contenido?.hero_imagen_estilo;
  const estiloImagen: HeroImagenEstilo =
    rawEstilo === 'panoramica' ? 'panoramica' : 'inmersiva';
  const posicionImagen: HeroImagenPosicion = contenido?.hero_imagen_posicion || 'center';
  const contrasteImagen: HeroImagenContraste = contenido?.hero_imagen_contraste || 'medio';
  const objectPosition = resolveHeroObjectPosition(posicionImagen);

  const isFullBleed = tieneImagen && estiloImagen === 'inmersiva';

  const cardClasses = [
    'hero-card',
    tieneImagen ? 'hero-card--with-image' : '',
    tieneImagen ? `hero-card--style-${estiloImagen}` : '',
    tieneImagen ? `hero-card--contrast-${contrasteImagen}` : '',
    tieneImagen && !mostrarMetricas ? 'hero-card--editorial' : '',
    !tieneContenidoEditorial && !mostrarMetricas ? 'hero-card--minimal' : '',
    isFullBleed ? 'hero-card--with-dock' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.section
      ref={heroRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: LUXURY_EASE }}
      className={`hero w-full max-w-full overflow-x-clip${
        isFullBleed ? ' hero--inmersiva' : ''
      }`}
    >
      <div className={cardClasses}>
        {/* Luz ambiental decorativa sutil (solo sin imagen full-bleed) */}
        {!isFullBleed && <div className="hero-ambient-glow" aria-hidden="true" />}

        {/* CAPA DE IMAGEN DE LADO A LADO CON DIFUMINACIÓN SUAVE Y TRANSICIÓN ZOOM/PARALLAX */}
        {tieneImagen && (
          <div className="hero-media-wrap" aria-hidden="true">
            <motion.img
              src={heroImagenUrl}
              alt=""
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              initial={{ scale: 1.09, opacity: 0.72 }}
              animate={{ scale: 1.01, opacity: 1 }}
              transition={{ duration: 1.15, ease: LUXURY_EASE }}
              style={{
                objectPosition,
                scale: isMobileViewport ? 1 : bgScale,
                y: isMobileViewport ? '0%' : bgY,
                willChange: isMobileViewport ? 'auto' : 'transform',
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

        {/* Contenedor interior alineado a 1320px sobre el lienzo de lado a lado */}
        {(tieneContenidoEditorial || mostrarMetricas) && (
          <div
            className={`hero-inner-grid${
              !mostrarMetricas || !tieneContenidoEditorial ? ' hero-inner-grid--single' : ''
            }`}
          >
            {/* Columna Izquierda: Contenido Editorial y CTAs reorganizados */}
            {tieneContenidoEditorial && (
              <div className="hero-content">
                {tieneBadges && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.08, ease: LUXURY_EASE }}
                    className="hero-badges-row"
                  >
                    {eyebrow && (
                      <span className="hero-eyebrow">
                        <Sparkles size={13} className="hero-eyebrow-icon" /> {eyebrow}
                      </span>
                    )}

                    {badgeUbicacion && (
                      <span className="hero-location-chip-inline">
                        <MapPinned size={12} style={{ color: isFullBleed ? 'var(--accent)' : 'var(--primary)', flexShrink: 0 }} />
                        <span>{badgeUbicacion}</span>
                      </span>
                    )}
                  </motion.div>
                )}

                {titulo && (
                  <motion.h1
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.16, ease: LUXURY_EASE }}
                    className="hero-title"
                  >
                    {titulo}
                  </motion.h1>
                )}

                {subtitulo && (
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.24, ease: LUXURY_EASE }}
                    className="hero-desc"
                  >
                    {subtitulo}
                  </motion.p>
                )}

                {/* Botones de Acción Rápida reorganizados: 1 fila equilibrada en PC / grilla adaptativa en móvil */}
                {tieneAlgunaCta && (
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.32, ease: LUXURY_EASE }}
                    className="hero-ctas hero-ctas--balanced"
                  >
                    {tieneCtaPrimario && (
                      <button
                        type="button"
                        className="btn btn-primary hero-cta-btn hero-cta-btn--primary min-h-[44px] active:scale-[0.98]"
                        onClick={onExploreClick}
                      >
                        <Search size={15} />
                        <span>{ctaTexto}</span>
                      </button>
                    )}

                    {tieneCtaPresupuesto && (
                      <button
                        type="button"
                        className="btn btn-outline hero-cta-btn hero-cta-btn--secondary min-h-[44px] active:scale-[0.98]"
                        onClick={onVisualClick}
                      >
                        <TrendingUp size={15} />
                        <span>{ctaPresupuestoTexto}</span>
                      </button>
                    )}

                    {tieneCtaSecundario && (
                      <button
                        type="button"
                        className="btn btn-outline hero-cta-btn hero-cta-btn--secondary min-h-[44px] active:scale-[0.98]"
                        onClick={onMenusClick}
                      >
                        <UtensilsCrossed size={15} />
                        <span>{ctaSecTexto}</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </div>
            )}

            {/* Panel de Métricas en Vivo */}
            {mostrarMetricas && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.26, ease: LUXURY_EASE }}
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

                {mostrarPasos && pasosActivos.length > 0 && (
                  <div className="steps-row">
                    {pasosActivos.map((pasoTexto, idx) => (
                      <div key={idx} className="step-pill">
                        <span>{idx + 1}.</span> {pasoTexto}
                      </div>
                    ))}
                  </div>
                )}

                <p className="hero-status-foot">
                  <MapPinned size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span>
                    {badgeUbicacion ? `Verificado en tiempo real · ${badgeUbicacion}` : 'Verificado en tiempo real'}
                  </span>
                </p>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* BARRA FLOTANTE DE RESERVA RÁPIDA (Diseño uniforme PC Pill / Mobile Card) */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.34, ease: LUXURY_EASE }}
        className="hero-quick-dock"
        role="search"
        aria-label="Buscador rápido de disponibilidad y reservas"
      >
        <div className="hero-quick-dock-field hero-quick-dock-field--finca">
          <label htmlFor="hero-dock-finca" className="hero-quick-dock-label">
            <Home size={12} style={{ color: 'var(--primary)' }} />
            <span>Propiedad</span>
          </label>
          <select
            id="hero-dock-finca"
            value={fincaElegidaId}
            onChange={(e) => setFincaElegidaId(e.target.value)}
            className="hero-quick-dock-control text-base md:text-sm"
          >
            <option value="">Todas las fincas</option>
            {fincasActivas.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre} ({f.capacidad}p)
              </option>
            ))}
          </select>
        </div>

        <div className="hero-quick-dock-divider" aria-hidden="true" />

        <div className="hero-quick-dock-dates">
          <div className="hero-quick-dock-field hero-quick-dock-field--date">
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
            <ChevronRight size={15} />
          </span>

          <div className="hero-quick-dock-field hero-quick-dock-field--date">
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
