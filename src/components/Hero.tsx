import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  HeroImagenPosicion,
  HeroImagenEstilo,
  HeroImagenContraste,
} from '../types';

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
}) => {
  const heroImagenUrl = (contenido?.hero_imagen_url || '').trim();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [heroImagenUrl]);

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
  const estiloImagen: HeroImagenEstilo = contenido?.hero_imagen_estilo || 'vitrina';
  const posicionImagen: HeroImagenPosicion = contenido?.hero_imagen_posicion || 'center';
  const contrasteImagen: HeroImagenContraste = contenido?.hero_imagen_contraste || 'medio';
  const objectPosition = resolveHeroObjectPosition(posicionImagen);

  const cardClasses = [
    'hero-card',
    tieneImagen ? 'hero-card--with-image' : '',
    tieneImagen ? `hero-card--style-${estiloImagen}` : '',
    tieneImagen ? `hero-card--contrast-${contrasteImagen}` : '',
    tieneImagen && !mostrarMetricas ? 'hero-card--editorial' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.section
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="hero w-full max-w-full overflow-x-hidden"
    >
      <div className={cardClasses}>
        {/* Luz ambiental decorativa sutil */}
        <div className="hero-ambient-glow" aria-hidden="true" />

        {/* MODO INMERSIVO / PANORÁMICO: Capa de fondo en el contenedor */}
        {tieneImagen && estiloImagen !== 'vitrina' && (
          <div className="hero-media-wrap" aria-hidden="true">
            <img
              src={heroImagenUrl}
              alt=""
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              className="hero-media-img"
              style={{ objectPosition }}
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

        {/* Columna Izquierda: Contenido Editorial y CTAs */}
        <div className="hero-content">
          <div className="hero-badges-row">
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
          </div>

          <h1 className="hero-title">{titulo}</h1>

          <p className="hero-desc">{subtitulo}</p>

          {/* Botones de Acción Rápida (táctiles 44px+, sin saltos de línea forzados en PC) */}
          <div className="hero-ctas hero-ctas--balanced">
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
          </div>

          {tieneImagen && estiloImagen === 'inmersiva' && !mostrarMetricas && badgeUbicacion && (
            <div className="hero-inmersiva-location">
              <MapPinned size={13} />
              <span>{badgeUbicacion}</span>
            </div>
          )}
        </div>

        {/* MODO VITRINA EDITORIAL: Marco fotográfico nítido y sin veladuras */}
        {tieneImagen && estiloImagen === 'vitrina' && (
          <div className="hero-showcase-frame">
            <img
              src={heroImagenUrl}
              alt={badgeUbicacion ? `Vista campestre en ${badgeUbicacion}` : 'Finca campestre destacada'}
              loading="eager"
              decoding="async"
              onError={() => setImgError(true)}
              className="hero-showcase-img"
              style={{ objectPosition }}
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
          </div>
        )}

        {/* Panel de Métricas en Vivo (dock horizontal en Vitrina/Panorámica con imagen, panel lateral sin imagen o en Inmersiva) */}
        {mostrarMetricas && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.12 }}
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
    </motion.section>
  );
};
