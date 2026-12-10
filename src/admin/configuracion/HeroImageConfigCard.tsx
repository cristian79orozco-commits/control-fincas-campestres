import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  Trash2,
  Link2,
  Sparkles,
  Check,
  Loader2,
  Monitor,
  Smartphone,
  MapPinned,
  LayoutTemplate,
  Crosshair,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  HeroImagenEstilo,
  HeroImagenPosicion,
  HeroImagenContraste,
} from '../../types';
import { resolveHeroObjectPosition } from '../../components/Hero';

interface HeroImageConfigCardProps {
  imagenUrl: string;
  urlInput: string;
  onUrlInputChange: (val: string) => void;
  estilo?: HeroImagenEstilo;
  posicion?: HeroImagenPosicion;
  contraste?: HeroImagenContraste;
  onEstiloChange?: (val: HeroImagenEstilo) => void;
  onPosicionChange?: (val: HeroImagenPosicion) => void;
  onContrasteChange?: (val: HeroImagenContraste) => void;
  subtituloImagen?: string;
  subtituloInput?: string;
  onSubtituloInputChange?: (val: string) => void;
  onGuardarSubtitulo?: () => void;
  onLimpiarSubtitulo?: () => void;
  guardandoSubtitulo?: boolean;
  subiendo: boolean;
  guardandoUrl: boolean;
  infoOptimizacion: string | null;
  onSubirImagen: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGuardarUrlManual: () => void;
  onEliminarImagen: () => void;
  previewEyebrow?: string;
  previewTitulo?: string;
  previewUbicacion?: string;
  previewCtaTexto?: string;
}

const ESTILOS_OPCIONES: {
  id: HeroImagenEstilo;
  label: string;
  desc: string;
}[] = [
  {
    id: 'inmersiva',
    label: 'Inmersiva Lado a Lado',
    desc: 'De lado a lado con difuminación suave y barra pill',
  },
  {
    id: 'panoramica',
    label: 'Panorámica Difuminada',
    desc: 'Fusión lateral degradada amplia y suave',
  },
];

const POSICIONES_GRID: { id: HeroImagenPosicion; label: string }[] = [
  { id: 'top-left', label: 'Superior izquierda' },
  { id: 'top', label: 'Superior centro' },
  { id: 'top-right', label: 'Superior derecha' },
  { id: 'left', label: 'Centro izquierda' },
  { id: 'center', label: 'Centro exacto' },
  { id: 'right', label: 'Centro derecha' },
  { id: 'bottom-left', label: 'Inferior izquierda' },
  { id: 'bottom', label: 'Inferior centro' },
  { id: 'bottom-right', label: 'Inferior derecha' },
];

const CONTRASTES_OPCIONES: { id: HeroImagenContraste; label: string }[] = [
  { id: 'suave', label: 'Suave' },
  { id: 'medio', label: 'Equilibrado' },
  { id: 'intenso', label: 'Intenso' },
];

/**
 * Componente presentacional High-End (Capa 1) para configurar la imagen protagonista
 * del Hero del panel del cliente, con vista previa dual (PC y Móvil), selector de estilo,
 * punto focal 3x3 y nivel de contraste.
 */
export const HeroImageConfigCard: React.FC<HeroImageConfigCardProps> = ({
  imagenUrl,
  urlInput,
  onUrlInputChange,
  estilo = 'inmersiva',
  posicion = 'center',
  contraste = 'medio',
  onEstiloChange,
  onPosicionChange,
  onContrasteChange,
  subtituloImagen = '',
  subtituloInput = '',
  onSubtituloInputChange,
  onGuardarSubtitulo,
  onLimpiarSubtitulo,
  guardandoSubtitulo = false,
  subiendo,
  guardandoUrl,
  infoOptimizacion,
  onSubirImagen,
  onGuardarUrlManual,
  onEliminarImagen,
  previewEyebrow = 'RESERVA DIRECTA',
  previewTitulo = 'Encuentra tu finca ideal aquí',
  previewUbicacion = 'Santa Elena, El Cerrito, Valle',
  previewCtaTexto = 'Explorar fincas disponibles',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const ocupado = subiendo || guardandoUrl || guardandoSubtitulo;
  const objectPosition = resolveHeroObjectPosition(posicion);
  const eyebrowText = previewEyebrow.trim();
  const tituloText = previewTitulo.trim();
  const ubicacionText = previewUbicacion.trim();
  const subtituloImgText = (onSubtituloInputChange ? subtituloInput : subtituloImagen).trim();
  const ctaText = previewCtaTexto.trim();

  const renderPreviewContent = () => {
    const isMobile = previewMode === 'mobile';
    const isInmersiva = estilo === 'inmersiva' && Boolean(imagenUrl);
    const isVitrina = estilo === 'vitrina';

    const scrimInmersivo =
      contraste === 'suave'
        ? 'linear-gradient(105deg, rgba(16,15,13,0.62) 0%, rgba(16,15,13,0.32) 60%, rgba(16,15,13,0.12) 100%)'
        : contraste === 'intenso'
          ? 'linear-gradient(105deg, rgba(16,15,13,0.92) 0%, rgba(16,15,13,0.72) 60%, rgba(16,15,13,0.45) 100%)'
          : 'linear-gradient(105deg, rgba(16,15,13,0.8) 0%, rgba(16,15,13,0.52) 55%, rgba(16,15,13,0.25) 100%)';

    const scrimPanoramico =
      contraste === 'suave'
        ? 'linear-gradient(90deg, var(--surface-2) 0%, color-mix(in srgb, var(--surface-2) 55%, transparent) 16%, transparent 44%)'
        : contraste === 'intenso'
          ? 'linear-gradient(90deg, var(--surface-2) 0%, color-mix(in srgb, var(--surface-2) 90%, transparent) 24%, color-mix(in srgb, var(--surface-2) 30%, transparent) 52%, transparent 76%)'
          : 'linear-gradient(90deg, var(--surface-2) 0%, color-mix(in srgb, var(--surface-2) 76%, transparent) 18%, transparent 48%)';

    const scrimMovilInmersivo =
      contraste === 'suave'
        ? 'linear-gradient(180deg, rgba(14,13,11,0.08) 0%, rgba(14,13,11,0.22) 45%, rgba(14,13,11,0.72) 100%)'
        : contraste === 'intenso'
          ? 'linear-gradient(180deg, rgba(14,13,11,0.34) 0%, rgba(14,13,11,0.58) 46%, rgba(14,13,11,0.92) 100%)'
          : 'linear-gradient(180deg, rgba(14,13,11,0.16) 0%, rgba(14,13,11,0.36) 44%, rgba(14,13,11,0.84) 100%)';

    if (isMobile) {
      return (
        <div
          style={{
            width: '100%',
            maxWidth: '280px',
            minHeight: isInmersiva ? '215px' : 'auto',
            margin: '0 auto',
            borderRadius: isInmersiva ? '16px 16px 22px 22px' : '18px',
            border: '1.5px solid var(--border)',
            background: 'var(--surface)',
            overflow: 'hidden',
            position: 'relative',
            padding: isVitrina ? '0.65rem' : '0',
            boxShadow: 'var(--sh-md)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: isInmersiva ? 'flex-end' : 'flex-start',
          }}
        >
          {imagenUrl && estilo !== 'inmersiva' && (
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '125px',
                borderRadius: isVitrina ? '12px' : '0',
                overflow: 'hidden',
                marginBottom: isVitrina ? '0.65rem' : '0',
              }}
            >
              <img
                src={imagenUrl}
                alt="Vista previa móvil Hero"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition,
                  WebkitMaskImage: isVitrina
                    ? 'none'
                    : 'linear-gradient(to bottom, #000 62%, transparent 100%)',
                  maskImage: isVitrina
                    ? 'none'
                    : 'linear-gradient(to bottom, #000 62%, transparent 100%)',
                }}
              />
              {isVitrina && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 'auto 0 0 0',
                    height: '45%',
                    background: 'linear-gradient(to top, rgba(16,15,13,0.58) 0%, transparent 100%)',
                  }}
                />
              )}
              {isVitrina && ubicacionText && (
                <span
                  style={{
                    position: 'absolute',
                    right: '0.45rem',
                    bottom: '0.45rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.2rem 0.48rem',
                    borderRadius: '999px',
                    background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
                    fontSize: '0.58rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                  }}
                >
                  <MapPinned size={9} style={{ color: 'var(--primary)' }} /> {ubicacionText}
                </span>
              )}
            </div>
          )}

          {imagenUrl && isInmersiva && (
            <>
              <img
                src={imagenUrl}
                alt="Vista previa inmersiva móvil"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: scrimMovilInmersivo,
                }}
              />
            </>
          )}

          {/* Barra superior de esquinas opuestas en móvil */}
          {isInmersiva && (ubicacionText || subtituloImgText) && (
            <div
              style={{
                position: 'relative',
                zIndex: 3,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '0.3rem',
                padding: '0.65rem 0.65rem 0',
                marginBottom: 'auto',
              }}
            >
              {ubicacionText && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.22rem',
                    padding: '0.2rem 0.48rem',
                    borderRadius: '999px',
                    background: 'rgba(16,15,13,0.48)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#fdfcf8',
                    fontSize: '0.52rem',
                    fontWeight: 700,
                  }}
                >
                  <MapPinned size={8} style={{ color: 'var(--accent)' }} /> {ubicacionText}
                </span>
              )}
              {subtituloImgText && (
                <span
                  style={{
                    marginLeft: 'auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.22rem',
                    padding: '0.2rem 0.52rem',
                    borderRadius: '999px',
                    background: 'rgba(20,18,16,0.58)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid color-mix(in srgb, var(--accent) 55%, rgba(255,255,255,0.2))',
                    color: '#fdfcf8',
                    fontSize: '0.53rem',
                    fontWeight: 800,
                  }}
                >
                  <Sparkles size={8} style={{ color: 'var(--accent)' }} /> {subtituloImgText}
                </span>
              )}
            </div>
          )}

          {(eyebrowText || (!isInmersiva && ubicacionText) || (!isInmersiva && subtituloImgText) || tituloText || ctaText) && (
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: isVitrina ? '0 0.2rem 0.2rem' : '0.7rem',
              }}
            >
              {(eyebrowText || (!isInmersiva && (ubicacionText || subtituloImgText))) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.28rem', alignItems: 'center' }}>
                  {eyebrowText && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.16rem 0.48rem',
                        borderRadius: '999px',
                        background: isInmersiva ? 'rgba(255,255,255,0.16)' : 'var(--primary-bg)',
                        color: isInmersiva ? '#fdfcf8' : 'var(--primary)',
                        fontSize: '0.54rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                      }}
                    >
                      <Sparkles size={9} /> {eyebrowText}
                    </span>
                  )}
                  {!isInmersiva && ubicacionText && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.22rem',
                        padding: '0.16rem 0.45rem',
                        borderRadius: '999px',
                        background: 'var(--surface-2)',
                        border: '1px solid var(--border)',
                        color: 'var(--text)',
                        fontSize: '0.52rem',
                        fontWeight: 700,
                      }}
                    >
                      <MapPinned size={8} style={{ color: 'var(--accent)' }} /> {ubicacionText}
                    </span>
                  )}
                  {!isInmersiva && subtituloImgText && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.22rem',
                        padding: '0.16rem 0.45rem',
                        borderRadius: '999px',
                        background: 'var(--surface-2)',
                        border: '1px solid var(--accent)',
                        color: 'var(--text)',
                        fontSize: '0.52rem',
                        fontWeight: 800,
                      }}
                    >
                      <Sparkles size={8} style={{ color: 'var(--accent)' }} /> {subtituloImgText}
                    </span>
                  )}
                </div>
              )}
              {tituloText && (
                <div
                  style={{
                    marginTop: eyebrowText ? '0.35rem' : 0,
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.06rem',
                    fontWeight: 700,
                    lineHeight: 1.12,
                    color: isInmersiva ? '#fdfcf8' : 'var(--text)',
                  }}
                >
                  {tituloText}
                </div>
              )}
              {ctaText && (
                <div
                  style={{
                    marginTop: tituloText || eyebrowText ? '0.48rem' : '0.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.28rem',
                    overflowX: 'hidden',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0.32rem 0.56rem',
                      borderRadius: '999px',
                      background: isInmersiva ? 'rgba(26, 107, 94, 0.72)' : 'var(--primary)',
                      backdropFilter: isInmersiva ? 'blur(10px)' : 'none',
                      border: isInmersiva ? '1px solid rgba(110, 210, 195, 0.42)' : 'none',
                      color: '#fff',
                      fontSize: '0.56rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {ctaText}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0.32rem 0.5rem',
                      borderRadius: '999px',
                      background: isInmersiva ? 'rgba(16, 15, 13, 0.48)' : 'var(--surface-2)',
                      backdropFilter: isInmersiva ? 'blur(10px)' : 'none',
                      border: isInmersiva ? '1px solid rgba(255,255,255,0.22)' : '1px solid var(--border)',
                      color: isInmersiva ? '#fdfcf8' : 'var(--text)',
                      fontSize: '0.55rem',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Presupuesto
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // Vista previa PC (Escritorio)
    return (
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: '220px',
          borderRadius: 'var(--rad-md, 18px)',
          border: '1.5px solid var(--border)',
          background: 'var(--surface-2)',
          display: 'grid',
          gridTemplateColumns: isVitrina && imagenUrl ? '1.05fr 0.95fr' : '1fr',
          gap: '1rem',
          alignItems: 'center',
          padding: '1.15rem',
        }}
      >
        {/* Fondos para modos Panorámica e Inmersiva */}
        {imagenUrl && estilo === 'panoramica' && (
          <>
            <img
              src={imagenUrl}
              alt="Vista previa panorámica Hero"
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: '72%',
                height: '100%',
                objectFit: 'cover',
                objectPosition,
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.48) 26%, #000 60%)',
                maskImage:
                  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.48) 26%, #000 60%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: scrimPanoramico,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        {imagenUrl && estilo === 'inmersiva' && (
          <>
            <img
              src={imagenUrl}
              alt="Vista previa inmersiva Hero"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition,
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: scrimInmersivo,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        {/* Columna principal PC */}
        {isInmersiva ? (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '192px',
              gap: '0.65rem',
            }}
          >
            {/* Esquinas opuestas superiores */}
            {(ubicacionText || subtituloImgText) && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                  width: '100%',
                }}
              >
                {ubicacionText && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.26rem',
                      padding: '0.22rem 0.58rem',
                      borderRadius: '999px',
                      background: 'rgba(20,18,16,0.48)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255,255,255,0.22)',
                      color: '#fdfcf8',
                      fontSize: '0.58rem',
                      fontWeight: 700,
                    }}
                  >
                    <MapPinned size={10} style={{ color: 'var(--accent)' }} /> {ubicacionText}
                  </span>
                )}
                {subtituloImgText && (
                  <span
                    style={{
                      marginLeft: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.28rem',
                      padding: '0.24rem 0.65rem',
                      borderRadius: '999px',
                      background: 'rgba(20,18,16,0.58)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid color-mix(in srgb, var(--accent) 58%, rgba(255,255,255,0.2))',
                      color: '#fdfcf8',
                      fontSize: '0.6rem',
                      fontWeight: 800,
                    }}
                  >
                    <Sparkles size={10} style={{ color: 'var(--accent)' }} /> {subtituloImgText}
                  </span>
                )}
              </div>
            )}

            {/* Centro editorial (si hay título o eyebrow) */}
            {(eyebrowText || tituloText) && (
              <div style={{ maxWidth: '64%' }}>
                {eyebrowText && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '999px',
                      background: 'rgba(255,255,255,0.16)',
                      color: '#fdfcf8',
                      fontSize: '0.58rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                    }}
                  >
                    <Sparkles size={9} /> {eyebrowText}
                  </span>
                )}
                {tituloText && (
                  <div
                    style={{
                      marginTop: eyebrowText ? '0.35rem' : 0,
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      lineHeight: 1.12,
                      color: '#fdfcf8',
                    }}
                  >
                    {tituloText}
                  </div>
                )}
              </div>
            )}

            {/* Franja horizontal inferior difuminada */}
            {ctaText && (
              <div style={{ marginTop: 'auto', display: 'flex', gap: '0.38rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span
                  style={{
                    padding: '0.28rem 0.62rem',
                    borderRadius: '999px',
                    background: 'rgba(26, 107, 94, 0.72)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(110, 210, 195, 0.42)',
                    color: '#fff',
                    fontSize: '0.58rem',
                    fontWeight: 700,
                  }}
                >
                  {ctaText}
                </span>
                <span
                  style={{
                    padding: '0.28rem 0.58rem',
                    borderRadius: '999px',
                    background: 'rgba(16, 15, 13, 0.46)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    color: '#fdfcf8',
                    fontSize: '0.58rem',
                    fontWeight: 600,
                  }}
                >
                  Presupuesto
                </span>
                <span
                  style={{
                    padding: '0.28rem 0.58rem',
                    borderRadius: '999px',
                    background: 'rgba(16, 15, 13, 0.46)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.22)',
                    color: '#fdfcf8',
                    fontSize: '0.58rem',
                    fontWeight: 600,
                  }}
                >
                  Planes de alimentación
                </span>
              </div>
            )}
          </div>
        ) : (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: isVitrina ? '100%' : '58%',
          }}
        >
          {(eyebrowText || ubicacionText || subtituloImgText) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
              {eyebrowText && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.22rem 0.58rem',
                    borderRadius: '999px',
                    background: 'var(--primary-bg)',
                    color: 'var(--primary)',
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                  }}
                >
                  <Sparkles size={10} /> {eyebrowText}
                </span>
              )}
              {ubicacionText && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.26rem',
                    padding: '0.22rem 0.55rem',
                    borderRadius: '999px',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                  }}
                >
                  <MapPinned size={10} style={{ color: 'var(--accent)' }} /> {ubicacionText}
                </span>
              )}
              {subtituloImgText && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.26rem',
                    padding: '0.22rem 0.55rem',
                    borderRadius: '999px',
                    background: 'var(--surface)',
                    border: '1px solid var(--accent)',
                    color: 'var(--text)',
                    fontSize: '0.6rem',
                    fontWeight: 800,
                  }}
                >
                  <Sparkles size={10} style={{ color: 'var(--accent)' }} /> {subtituloImgText}
                </span>
              )}
            </div>
          )}
          {tituloText && (
            <div
              style={{
                marginTop: eyebrowText || ubicacionText ? '0.45rem' : 0,
                fontFamily: 'var(--font-display)',
                fontSize: '1.3rem',
                fontWeight: 700,
                lineHeight: 1.12,
                color: 'var(--text)',
              }}
            >
              {tituloText}
            </div>
          )}
          <div
            style={{
              marginTop: '0.32rem',
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              lineHeight: 1.4,
            }}
          >
            Así lucirá tu fotografía en el encabezado principal del cliente.
          </div>
          {ctaText && (
            <div style={{ marginTop: '0.65rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  padding: '0.3rem 0.65rem',
                  borderRadius: '8px',
                  background: 'var(--primary)',
                  color: '#fff',
                  fontSize: '0.64rem',
                  fontWeight: 700,
                }}
              >
                {ctaText}
              </span>
            </div>
          )}
        </div>
        )}

        {/* Columna derecha Vitrina Editorial o Estado vacío */}
        {imagenUrl && isVitrina ? (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              height: '175px',
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1.5px solid var(--border)',
              boxShadow: 'var(--sh-md)',
            }}
          >
            <img
              src={imagenUrl}
              alt="Vista previa vitrina Hero"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition,
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 'auto 0 0 0',
                height: '45%',
                background:
                  contraste === 'suave'
                    ? 'linear-gradient(to top, rgba(16,15,13,0.4) 0%, transparent 100%)'
                    : contraste === 'intenso'
                      ? 'linear-gradient(to top, rgba(16,15,13,0.75) 0%, transparent 100%)'
                      : 'linear-gradient(to top, rgba(16,15,13,0.58) 0%, transparent 100%)',
              }}
            />
            {ubicacionText && (
              <span
                style={{
                  position: 'absolute',
                  right: '0.55rem',
                  bottom: '0.55rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.28rem',
                  padding: '0.22rem 0.55rem',
                  borderRadius: '999px',
                  background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  color: 'var(--text)',
                }}
              >
                <MapPinned size={10} style={{ color: 'var(--primary)' }} /> {ubicacionText}
              </span>
            )}
          </div>
        ) : !imagenUrl ? (
          <div
            style={{
              position: 'absolute',
              right: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '36%',
              height: '72%',
              borderRadius: '14px',
              border: '1.5px dashed var(--border)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
              color: 'var(--text-muted)',
              fontSize: '0.74rem',
              textAlign: 'center',
              padding: '0.5rem',
              background: 'color-mix(in srgb, var(--surface) 50%, transparent)',
            }}
          >
            <ImagePlus size={20} style={{ opacity: 0.65 }} />
            <span>Sin imagen asignada</span>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div
      className="panel relative overflow-hidden"
      style={{
        gridColumn: '1 / -1',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
      }}
    >
      <div
        className="panel-header"
        style={{
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div
            className="panel-title"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <ImagePlus size={18} style={{ color: 'var(--primary)' }} /> Imagen Protagonista del Panel Cliente (Hero)
          </div>
          <span className="text-xs text-muted">
            Personaliza encuadre, estilo de vitrina y contraste con sincronización inmediata PC y Móvil
          </span>
        </div>

        {/* Selector de Vista Previa PC / Móvil */}
        <div
          style={{
            display: 'inline-flex',
            gap: '0.25rem',
            padding: '0.25rem',
            borderRadius: '10px',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
          }}
        >
          <button
            type="button"
            onClick={() => setPreviewMode('desktop')}
            className="min-h-[36px] active:scale-[0.98]"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.35rem 0.7rem',
              borderRadius: '7px',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: previewMode === 'desktop' ? 'var(--primary)' : 'transparent',
              color: previewMode === 'desktop' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.15s ease',
            }}
          >
            <Monitor size={14} /> PC
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('mobile')}
            className="min-h-[36px] active:scale-[0.98]"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.35rem 0.7rem',
              borderRadius: '7px',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: previewMode === 'mobile' ? 'var(--primary)' : 'transparent',
              color: previewMode === 'mobile' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.15s ease',
            }}
          >
            <Smartphone size={14} /> Móvil
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '1.25rem',
          alignItems: 'start',
        }}
      >
        {/* Columna 1: Vista previa en vivo dual PC / Móvil */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {renderPreviewContent()}
          <div
            className="text-xs text-muted"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.4rem',
              padding: '0 0.25rem',
            }}
          >
            <span>
              Vista previa en tiempo real ({previewMode === 'desktop' ? 'Escritorio' : 'Teléfono'})
            </span>
            {imagenUrl && (
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>
                Estilo: {ESTILOS_OPCIONES.find((e) => e.id === estilo)?.label}
              </span>
            )}
          </div>
        </div>

        {/* Columna 2: Controles de subida, estilo, encuadre y contraste */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            onChange={onSubirImagen}
            style={{ display: 'none' }}
          />

          {/* Acciones de archivo */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={ocupado}
              className="btn btn-primary min-h-[44px] active:scale-[0.98]"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.65rem 1.1rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                flex: '1 1 auto',
                justifyContent: 'center',
              }}
            >
              {subiendo ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
              {subiendo
                ? 'Optimizando WebP...'
                : imagenUrl
                  ? 'Cambiar imagen'
                  : 'Subir imagen desde equipo'}
            </button>

            {imagenUrl && (
              <button
                type="button"
                onClick={onEliminarImagen}
                disabled={ocupado}
                className="btn btn-outline min-h-[44px] min-w-[44px] active:scale-[0.98]"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.65rem 0.95rem',
                  fontSize: '0.82rem',
                  borderColor: 'var(--danger)',
                  color: 'var(--danger)',
                }}
              >
                <Trash2 size={15} /> Quitar
              </button>
            )}
          </div>

          {infoOptimizacion && (
            <div
              className="text-xs"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: 'var(--success)',
                fontWeight: 600,
              }}
            >
              <Check size={14} /> {infoOptimizacion}
            </div>
          )}

          {/* Campo URL manual */}
          <div className="field" style={{ margin: 0 }}>
            <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              O pegar URL directa de imagen
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => onUrlInputChange(e.target.value)}
                placeholder="https://..."
                className="text-base md:text-sm min-h-[44px]"
                style={{ flex: '1 1 190px' }}
              />
              <button
                type="button"
                onClick={onGuardarUrlManual}
                disabled={ocupado || !urlInput.trim() || urlInput.trim() === imagenUrl}
                className="btn btn-secondary min-h-[44px] active:scale-[0.98]"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.55rem 0.9rem',
                  fontSize: '0.8rem',
                }}
              >
                <Link2 size={14} /> Aplicar URL
              </button>
            </div>
          </div>

          {/* Subtítulo editable de la imagen / Finca Top destacada */}
          {onSubtituloInputChange && onGuardarSubtitulo && (
            <div
              className="field"
              style={{
                margin: 0,
                padding: '0.75rem',
                borderRadius: '12px',
                background: 'color-mix(in srgb, var(--accent) 6%, var(--surface-2))',
                border: '1px solid color-mix(in srgb, var(--accent) 28%, var(--border))',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.35rem',
                }}
              >
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text)',
                    textTransform: 'none',
                    letterSpacing: 'normal',
                  }}
                >
                  <Sparkles size={13} style={{ color: 'var(--accent)' }} /> Subtítulo de la imagen destacada (Finca Top)
                </label>
                {subtituloImagen && onLimpiarSubtitulo && (
                  <button
                    type="button"
                    onClick={onLimpiarSubtitulo}
                    disabled={ocupado}
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--danger)',
                      cursor: 'pointer',
                      padding: '0.15rem 0.4rem',
                    }}
                  >
                    Ocultar
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={subtituloInput}
                  onChange={(e) => onSubtituloInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      onGuardarSubtitulo();
                    }
                  }}
                  placeholder="Ej: Finca Villa Lupita"
                  className="text-base md:text-sm min-h-[44px]"
                  style={{ flex: '1 1 190px' }}
                />
                <button
                  type="button"
                  onClick={onGuardarSubtitulo}
                  disabled={ocupado || subtituloInput.trim() === subtituloImagen.trim()}
                  className="btn btn-primary min-h-[44px] active:scale-[0.98]"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.55rem 0.95rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {guardandoSubtitulo ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  Guardar nombre
                </button>
              </div>
              <span className="text-xs text-muted" style={{ marginTop: '0.35rem', lineHeight: 1.35 }}>
                Aparece en la esquina superior derecha de la portada (opuesta a la ubicación) para destacar tu finca más top.
              </span>
            </div>
          )}

          {/* Selector de Estilo Visual */}
          {onEstiloChange && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--text)',
                  marginBottom: '0.45rem',
                }}
              >
                <LayoutTemplate size={14} style={{ color: 'var(--primary)' }} /> Estilo de presentación en el Hero
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                  gap: '0.45rem',
                }}
              >
                {ESTILOS_OPCIONES.map((op) => {
                  const activo = estilo === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => onEstiloChange(op.id)}
                      className="min-h-[44px] active:scale-[0.98]"
                      style={{
                        textAlign: 'left',
                        padding: '0.5rem 0.65rem',
                        borderRadius: '10px',
                        border: activo
                          ? '1.5px solid var(--primary)'
                          : '1px solid var(--border)',
                        background: activo
                          ? 'color-mix(in srgb, var(--primary-bg) 55%, var(--surface))'
                          : 'var(--surface-2)',
                        cursor: 'pointer',
                        transition: 'all 0.16s ease',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 800,
                          color: activo ? 'var(--primary)' : 'var(--text)',
                        }}
                      >
                        {op.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.66rem',
                          color: 'var(--text-muted)',
                          lineHeight: 1.25,
                          marginTop: '0.15rem',
                        }}
                      >
                        {op.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Encuadre 3x3 y Contraste */}
          {(onPosicionChange || onContrasteChange) && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                gap: '0.75rem',
                padding: '0.75rem',
                borderRadius: '12px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
              }}
            >
              {onPosicionChange && (
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: 'var(--text)',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <Crosshair size={13} style={{ color: 'var(--primary)' }} /> Punto de encuadre
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '0.3rem',
                      maxWidth: '144px',
                    }}
                  >
                    {POSICIONES_GRID.map((p) => {
                      const active = posicion === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          title={p.label}
                          aria-label={p.label}
                          onClick={() => onPosicionChange(p.id)}
                          className="active:scale-[0.95]"
                          style={{
                            height: '36px',
                            borderRadius: '7px',
                            border: active
                              ? '1.5px solid var(--primary)'
                              : '1px solid var(--border)',
                            background: active ? 'var(--primary)' : 'var(--surface)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            style={{
                              width: '7px',
                              height: '7px',
                              borderRadius: '999px',
                              background: active ? '#fff' : 'var(--text-muted)',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {onContrasteChange && (
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: 'var(--text)',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <SlidersHorizontal size={13} style={{ color: 'var(--primary)' }} /> Contraste / veladura
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {CONTRASTES_OPCIONES.map((c) => {
                      const active = contraste === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onContrasteChange(c.id)}
                          className="min-h-[36px] active:scale-[0.98]"
                          style={{
                            padding: '0.35rem 0.65rem',
                            borderRadius: '8px',
                            border: active
                              ? '1.5px solid var(--primary)'
                              : '1px solid var(--border)',
                            background: active
                              ? 'color-mix(in srgb, var(--primary-bg) 55%, var(--surface))'
                              : 'var(--surface)',
                            color: active ? 'var(--primary)' : 'var(--text)',
                            fontSize: '0.74rem',
                            fontWeight: active ? 800 : 600,
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-muted" style={{ margin: 0, lineHeight: 1.45 }}>
            Optimización automática a WebP HD (1920px) en Supabase Storage (<code>finca-imagenes/hero/</code>) con sincronización en tiempo real hacia el panel cliente.
          </p>
        </div>
      </div>
    </div>
  );
};
