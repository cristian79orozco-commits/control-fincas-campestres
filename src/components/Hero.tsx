import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Search,
  MapPinned,
  UtensilsCrossed,
  TrendingUp,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type {
  ContenidoSitio,
  Finca,
  HeroImagenPosicion,
  HeroImagenEstilo,
  HeroImagenContraste,
} from '../types';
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
  fincas: _fincas,
  onSelectFinca: _onSelectFinca,
}) => {
  const heroImagenUrl = (contenido?.hero_imagen_url || '').trim();
  const [imgError, setImgError] = useState(false);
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

  // Parallax + zoom suave al hacer scroll (60 FPS GPU-only)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.12]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);

  useEffect(() => {
    setImgError(false);
  }, [heroImagenUrl]);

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
  const subtituloImagen = resolverTextoHero(
    contenido?.hero_imagen_subtitulo,
    CONTENIDO_SITIO_DEFAULT.hero_imagen_subtitulo || ''
  );

  const tieneImagen = Boolean(heroImagenUrl) && !imgError;
  const rawEstilo = contenido?.hero_imagen_estilo;
  const estiloImagen: HeroImagenEstilo =
    rawEstilo === 'panoramica' ? 'panoramica' : 'inmersiva';
  const posicionImagen: HeroImagenPosicion = contenido?.hero_imagen_posicion || 'center';
  const contrasteImagen: HeroImagenContraste = contenido?.hero_imagen_contraste || 'medio';
  const objectPosition = resolveHeroObjectPosition(posicionImagen);

  const isFullBleed = tieneImagen && estiloImagen === 'inmersiva';

  const tieneBadges = Boolean(eyebrow || (!isFullBleed && (badgeUbicacion || subtituloImagen)));
  const tieneCtaPrimario = Boolean(ctaTexto);
  const tieneCtaPresupuesto = Boolean(ctaPresupuestoTexto && onVisualClick);
  const tieneCtaSecundario = Boolean(ctaSecTexto && onMenusClick);
  const tieneAlgunaCta = tieneCtaPrimario || tieneCtaPresupuesto || tieneCtaSecundario;
  const tieneContenidoEditorial = tieneBadges || Boolean(titulo) || Boolean(subtitulo) || (!isFullBleed && tieneAlgunaCta);
  const tieneEsquinasInmersivas = isFullBleed && Boolean(badgeUbicacion || subtituloImagen);

  const cardClasses = [
    'hero-card',
    tieneImagen ? 'hero-card--with-image' : '',
    tieneImagen ? `hero-card--style-${estiloImagen}` : '',
    tieneImagen ? `hero-card--contrast-${contrasteImagen}` : '',
    tieneImagen && !mostrarMetricas ? 'hero-card--editorial' : '',
    !tieneContenidoEditorial && !mostrarMetricas ? 'hero-card--minimal' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderCtas = (glassMode: boolean) => {
    if (!tieneAlgunaCta) return null;
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.22, ease: LUXURY_EASE }}
        className={`hero-ctas hero-ctas--balanced${glassMode ? ' hero-ctas--glass' : ''}`}
      >
        {tieneCtaPrimario && (
          <button
            type="button"
            className="btn btn-primary hero-cta-btn hero-cta-btn--primary min-h-[44px] active:scale-[0.97]"
            onClick={onExploreClick}
          >
            <Search size={15} />
            <span>{ctaTexto}</span>
          </button>
        )}

        {tieneCtaPresupuesto && (
          <button
            type="button"
            className="btn btn-outline hero-cta-btn hero-cta-btn--secondary min-h-[44px] active:scale-[0.97]"
            onClick={onVisualClick}
          >
            <TrendingUp size={15} />
            <span>{ctaPresupuestoTexto}</span>
          </button>
        )}

        {tieneCtaSecundario && (
          <button
            type="button"
            className="btn btn-outline hero-cta-btn hero-cta-btn--secondary min-h-[44px] active:scale-[0.97]"
            onClick={onMenusClick}
          >
            <UtensilsCrossed size={15} />
            <span>{ctaSecTexto}</span>
          </button>
        )}
      </motion.div>
    );
  };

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
            {estiloImagen === 'panoramica' && subtituloImagen && (
              <div className="hero-featured-pill-corner">
                <Sparkles size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>{subtituloImagen}</span>
              </div>
            )}
            {!mostrarMetricas && badgeUbicacion && estiloImagen === 'panoramica' && (
              <div className="hero-location-pill">
                <MapPinned size={13} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span>{badgeUbicacion}</span>
              </div>
            )}
          </div>
        )}

        {/* Esquinas superiores distribuidas (Ubicación a la izquierda · Finca Top a la derecha) */}
        {tieneEsquinasInmersivas && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: LUXURY_EASE }}
            className="hero-top-corners"
          >
            {badgeUbicacion && (
              <div className="hero-corner-pill hero-corner-pill--location">
                <MapPinned size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>{badgeUbicacion}</span>
              </div>
            )}

            {subtituloImagen && (
              <div className="hero-corner-pill hero-corner-pill--featured">
                <Sparkles size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>{subtituloImagen}</span>
              </div>
            )}
          </motion.div>
        )}

        {/* Contenedor interior alineado a 1320px sobre el lienzo de lado a lado */}
        {(tieneContenidoEditorial || mostrarMetricas) && (
          <div
            className={`hero-inner-grid${
              !mostrarMetricas || !tieneContenidoEditorial ? ' hero-inner-grid--single' : ''
            }`}
          >
            {/* Columna Izquierda: Contenido Editorial y CTAs */}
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

                    {!isFullBleed && badgeUbicacion && (
                      <span className="hero-location-chip-inline">
                        <MapPinned size={12} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                        <span>{badgeUbicacion}</span>
                      </span>
                    )}

                    {!tieneImagen && subtituloImagen && (
                      <span className="hero-location-chip-inline hero-location-chip-inline--featured">
                        <Sparkles size={12} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                        <span>{subtituloImagen}</span>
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

                {!isFullBleed && renderCtas(false)}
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

        {/* Franja horizontal inferior difuminada en contraste con la imagen (sin estorbar el centro) */}
        {isFullBleed && tieneAlgunaCta && (
          <div className="hero-bottom-bar">
            {renderCtas(true)}
          </div>
        )}
      </div>
    </motion.section>
  );
};
