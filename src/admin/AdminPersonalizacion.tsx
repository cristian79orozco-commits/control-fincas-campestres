import React from 'react';
import {
  Palette, Save, RotateCcw, Eye, ArrowUp, ArrowDown,
  Plus, Trash2, HelpCircle, Sparkles, Layout,
  Layers, MessageSquare, Utensils, HelpCircle as FaqIcon, Globe,
  X, TrendingUp, Scale, FileCheck2, Smartphone, Monitor
} from 'lucide-react';
import type { ContenidoSitio, SeccionClave } from '../types';
import { usePersonalizacionController } from '../hooks/usePersonalizacionController';
import { useHeroImagenController } from '../hooks/useHeroImagenController';
import { HeroImageConfigCard } from './configuracion/HeroImageConfigCard';
import { resolveHeroObjectPosition } from '../components/Hero';

interface AdminPersonalizacionProps {
  contenido: ContenidoSitio;
  guardando: boolean;
  onGuardar: (datos: Partial<ContenidoSitio>) => Promise<{ success: boolean; error?: string }>;
  onRestablecer: () => Promise<{ success: boolean; error?: string }>;
  onVerSitioPublico: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  openConfirm: (title: string, message: string, onConfirm: () => void) => void;
}

const SECCIONES_INFO: Record<
  SeccionClave,
  { label: string; desc: string; icon: React.ReactNode }
> = {
  banner: {
    label: 'Banner Superior de Aviso',
    desc: 'Franja superior de anuncios, avisos importantes o temporadas.',
    icon: <Sparkles size={16} />,
  },
  hero: {
    label: 'Encabezado Hero Principal',
    desc: 'Título grande, descripción persuasiva, llamadas a la acción y métricas.',
    icon: <Layout size={16} />,
  },
  destacados: {
    label: 'Información Destacada / Beneficios',
    desc: 'Tarjetas destacando ventajas competitivas, tranquilidad y servicios.',
    icon: <Sparkles size={16} />,
  },
  graficos: {
    label: 'Visualización & Gráficos Interactivos (Chart.js)',
    desc: 'Comparativa de fincas y simulador dinámico de inversión con ahorro directo.',
    icon: <TrendingUp size={16} />,
  },
  estado: {
    label: 'Resumen de Estado Actual',
    desc: 'Chips de disponibilidad en vivo con acceso directo a cada finca.',
    icon: <Layers size={16} />,
  },
  filtros: {
    label: 'Filtros de Búsqueda',
    desc: 'Selector de fechas, capacidad requerida y amenidades.',
    icon: <Layers size={16} />,
  },
  catalogo: {
    label: 'Catálogo de Fincas Campestres',
    desc: 'Fichas de propiedades con fotografías en alta calidad y botón cotizar.',
    icon: <Globe size={16} />,
  },
  comparador: {
    label: 'Comparador de Fincas Cara a Cara',
    desc: 'Matriz comparativa lado a lado entre fincas seleccionadas por el cliente.',
    icon: <Scale size={16} />,
  },
  portal_cliente: {
    label: 'Portal del Huésped (Consulta de Reserva)',
    desc: 'Módulo de autogestión para verificar estado, saldo y comprobantes.',
    icon: <FileCheck2 size={16} />,
  },
  menus: {
    label: 'Gastronomía y Menús Campestres',
    desc: 'Presentación comercial de opciones de alimentación típica y asados.',
    icon: <Utensils size={16} />,
  },
  faq: {
    label: 'Preguntas Frecuentes (FAQ)',
    desc: 'Acordeones respondiendo dudas clave sobre reservas y condiciones.',
    icon: <FaqIcon size={16} />,
  },
};

export const AdminPersonalizacion: React.FC<AdminPersonalizacionProps> = (props) => {
  const {
    form,
    tabActiva,
    setTabActiva,
    hayCambios,
    modalPreviewOpen,
    setModalPreviewOpen,
    previewDevice,
    setPreviewDevice,
    guardando,
    handleChange,
    handleGuardar,
    handleRestablecer,
    moverSeccion,
    toggleVisibilidad,
    esVisible,
    handleAddBeneficio,
    handleUpdateBeneficio,
    handleRemoveBeneficio,
    handleAddFaq,
    handleUpdateFaq,
    handleRemoveFaq,
  } = usePersonalizacionController(props);

  const { onVerSitioPublico } = props;

  const heroImgCtrl = useHeroImagenController({
    imagenActual: props.contenido.hero_imagen_url,
    subtituloActual: props.contenido.hero_imagen_subtitulo,
    estiloActual: props.contenido.hero_imagen_estilo,
    posicionActual: props.contenido.hero_imagen_posicion,
    contrasteActual: props.contenido.hero_imagen_contraste,
    onGuardarContenido: props.onGuardar,
    showToast: props.showToast,
  });

  return (
    <div className="admin-personalizacion" style={{ display: 'grid', gap: '1.25rem' }}>
      {/* Barra de cabecera con acciones */}
      <div
        className="panel"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          background: 'var(--surface)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Palette size={22} style={{ color: 'var(--primary)' }} />
            <h2 className="panel-title" style={{ margin: 0 }}>
              Personalización del Sitio Público & Panel del Cliente
            </h2>
            {hayCambios && (
              <span className="status-badge s-warn" style={{ fontSize: '0.72rem' }}>
                Cambios pendientes
              </span>
            )}
          </div>
          <div className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>
            Controla integralmente qué secciones, gráficos interactivos, textos y vistas pueden visualizar tus clientes.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => setModalPreviewOpen(true)}
            title="Previsualizar cambios en simulador de pantalla"
            style={{ gap: '5px' }}
          >
            <Monitor size={15} /> Simulador en Vivo
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={onVerSitioPublico}
            title="Abrir la página de inicio como cliente"
          >
            <Eye size={15} /> Ver Sitio Público
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={handleRestablecer}
            disabled={guardando}
            title="Restaurar textos y orden predeterminados"
          >
            <RotateCcw size={15} /> Restablecer
          </button>

          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleGuardar}
            disabled={guardando}
            style={{ minWidth: '130px', justifyContent: 'center' }}
          >
            {guardando ? (
              'Guardando…'
            ) : (
              <>
                <Save size={15} /> Guardar Cambios
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sub-navegación por pestañas */}
      <div
        style={{
          display: 'flex',
          gap: '0.4rem',
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '0.4rem',
        }}
      >
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'orden' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('orden')}
        >
          <Layers size={14} /> Orden & Secciones ({form.orden_secciones.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'hero' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('hero')}
        >
          <Layout size={14} /> Banner & Hero
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'graficos' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('graficos')}
        >
          <TrendingUp size={14} /> Gráficos & Visualización
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'busqueda' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('busqueda')}
        >
          <Globe size={14} /> Catálogo & Comparador
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'destacados' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('destacados')}
        >
          <Sparkles size={14} /> Destacados ({form.destacados_items.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'menus' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('menus')}
        >
          <Utensils size={14} /> Gastronomía Pública
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'faq' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('faq')}
        >
          <HelpCircle size={14} /> Preguntas Frecuentes ({form.faq_items.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tabActiva === 'footer' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTabActiva('footer')}
        >
          <MessageSquare size={14} /> Pie de Página
        </button>
      </div>

      {/* PESTAÑA 1: ORDEN Y VISIBILIDAD DE SECCIONES */}
      {tabActiva === 'orden' && (
        <div className="panel" style={{ background: 'var(--surface)' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <div>
              <div className="panel-title">Estructura y Orden del Sitio Público</div>
              <div className="text-xs text-muted mt-1">
                Enciende, apaga o reordena cualquier sección pública para controlar con total precisión la experiencia de tus clientes.
              </div>
            </div>
            <span className="status-badge s-info">
              {form.orden_secciones.filter(esVisible).length} de {form.orden_secciones.length} secciones activas
            </span>
          </div>

          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {form.orden_secciones.map((secClave, idx) => {
              const info = SECCIONES_INFO[secClave];
              const visible = esVisible(secClave);
              return (
                <div
                  key={secClave}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    padding: '0.85rem 1.1rem',
                    background: visible ? 'var(--surface-2)' : 'color-mix(in srgb, var(--surface-2) 40%, transparent)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--rad-sm)',
                    opacity: visible ? 1 : 0.65,
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flex: '1 1 200px', minWidth: 0 }}>
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: 'var(--surface-3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--text-muted)',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span style={{ color: 'var(--primary)', display: 'flex' }}>
                      {info?.icon}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text)' }}>
                        {info?.label || secClave}
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {info?.desc || ''}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={idx === 0}
                      onClick={() => moverSeccion(secClave, 'arriba')}
                      title="Mover hacia arriba"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={idx === form.orden_secciones.length - 1}
                      onClick={() => moverSeccion(secClave, 'abajo')}
                      title="Mover hacia abajo"
                    >
                      <ArrowDown size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleVisibilidad(secClave)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--rad-full)',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        background: visible ? 'var(--primary)' : 'var(--surface-3)',
                        color: visible ? '#ffffff' : 'var(--text-muted)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {visible ? 'Visible' : 'Oculto'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PESTAÑA 2: HERO & BANNER */}
      {tabActiva === 'hero' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {/* Banner Superior */}
          <div className="panel" style={{ background: 'var(--surface)' }}>
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              <div>
                <div className="panel-title">Banner Superior Promocional</div>
                <div className="text-xs text-muted mt-1">Franja delgada superior para promociones directas.</div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.banner_visible}
                  onChange={e => handleChange('banner_visible', e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <div className="field">
                <label>Texto del anuncio</label>
                <input
                  type="text"
                  value={form.banner_texto}
                  onChange={e => handleChange('banner_texto', e.target.value)}
                  placeholder="Ej: ¡Reserva directa sin comisiones!"
                />
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 160px', gap: '0.75rem' }}>
                <div className="field">
                  <label>Texto del enlace</label>
                  <input
                    type="text"
                    value={form.banner_link_texto}
                    onChange={e => handleChange('banner_link_texto', e.target.value)}
                    placeholder="Ver disponibilidad"
                  />
                </div>
                <div className="field">
                  <label>Destino (#id o URL)</label>
                  <input
                    type="text"
                    value={form.banner_link_url}
                    onChange={e => handleChange('banner_link_url', e.target.value)}
                    placeholder="#catalogo"
                  />
                </div>
                <div className="field">
                  <label>Estilo / Tipo</label>
                  <select
                    value={form.banner_tipo}
                    onChange={e => handleChange('banner_tipo', e.target.value as any)}
                  >
                    <option value="promo">Promoción (Verde)</option>
                    <option value="info">Informativo (Azul)</option>
                    <option value="aviso">Aviso Especial (Dorado)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Encabezado Hero */}
          <div className="panel" style={{ background: 'var(--surface)' }}>
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              <div>
                <div className="panel-title">Encabezado Hero Principal</div>
                <div className="text-xs text-muted mt-1">Impacto visual inicial, títulos y llamadas a la acción.</div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.hero_visible}
                  onChange={e => handleChange('hero_visible', e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <div
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--rad-xs, 8px)',
                  background: 'color-mix(in srgb, var(--primary-bg) 55%, var(--surface-2))',
                  border: '1px solid color-mix(in srgb, var(--primary) 28%, var(--border))',
                  fontSize: '0.78rem',
                  color: 'var(--text)',
                  lineHeight: 1.45,
                }}
              >
                <strong style={{ color: 'var(--primary)' }}>Edición dinámica:</strong> Puedes modificar o dejar vacío cualquier campo o etiqueta (sub-etiqueta, ubicación, subtítulo o botones). Al dejarlo vacío y guardar, el elemento desaparece por completo de la portada para darte mayor espacio visual.
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <label>Eyebrow / Sub-etiqueta superior</label>
                    {(form.hero_eyebrow ?? '').length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleChange('hero_eyebrow', '')}
                        style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--danger)', cursor: 'pointer', padding: '0.1rem 0.35rem' }}
                        title="Ocultar esta etiqueta"
                      >
                        Ocultar
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={form.hero_eyebrow ?? ''}
                    onChange={e => handleChange('hero_eyebrow', e.target.value)}
                    placeholder="Dejar vacío para ocultar (ej: Reserva directa sin comisiones)"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>

                <div className="field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <label>Etiqueta de ubicación (Badge sobre la portada)</label>
                    {(form.hero_badge_ubicacion ?? '').length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleChange('hero_badge_ubicacion', '')}
                        style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--danger)', cursor: 'pointer', padding: '0.1rem 0.35rem' }}
                        title="Ocultar esta etiqueta"
                      >
                        Ocultar
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={form.hero_badge_ubicacion ?? ''}
                    onChange={e => handleChange('hero_badge_ubicacion', e.target.value)}
                    placeholder="Dejar vacío para ocultar (ej: Santa Elena, El Cerrito, Valle)"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>
              </div>

              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <label>Título Principal</label>
                  {(form.hero_titulo ?? '').length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleChange('hero_titulo', '')}
                      style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--danger)', cursor: 'pointer', padding: '0.1rem 0.35rem' }}
                    >
                      Ocultar
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={form.hero_titulo ?? ''}
                  onChange={e => handleChange('hero_titulo', e.target.value)}
                  placeholder="Dejar vacío para ocultar el título"
                  className="text-base md:text-sm min-h-[44px]"
                />
              </div>

              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <label>Subtítulo o descripción persuasiva</label>
                  {(form.hero_subtitulo ?? '').length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleChange('hero_subtitulo', '')}
                      style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--danger)', cursor: 'pointer', padding: '0.1rem 0.35rem' }}
                    >
                      Ocultar
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={form.hero_subtitulo ?? ''}
                  onChange={e => handleChange('hero_subtitulo', e.target.value)}
                  placeholder="Dejar vacío para ocultar el subtítulo y liberar espacio..."
                  className="text-base md:text-sm"
                />
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.75rem' }}>
                <div className="field">
                  <label>Botón Primario (Explorar)</label>
                  <input
                    type="text"
                    value={form.hero_cta_texto ?? ''}
                    onChange={e => handleChange('hero_cta_texto', e.target.value)}
                    placeholder="Dejar vacío para ocultar"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>
                <div className="field">
                  <label>Botón Presupuesto / Gráficos</label>
                  <input
                    type="text"
                    value={form.hero_cta_presupuesto_texto ?? ''}
                    onChange={e => handleChange('hero_cta_presupuesto_texto', e.target.value)}
                    placeholder="Dejar vacío para ocultar"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>
                <div className="field">
                  <label>Botón Secundario (Gastronomía)</label>
                  <input
                    type="text"
                    value={form.hero_cta_secundario_texto ?? ''}
                    onChange={e => handleChange('hero_cta_secundario_texto', e.target.value)}
                    placeholder="Dejar vacío para ocultar"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', minHeight: '44px' }}>
                  <input
                    type="checkbox"
                    checked={form.hero_mostrar_metricas}
                    onChange={e => handleChange('hero_mostrar_metricas', e.target.checked)}
                  />
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Mostrar métricas en vivo (fincas disponibles / ocupación)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', minHeight: '44px' }}>
                  <input
                    type="checkbox"
                    checked={form.hero_mostrar_pasos}
                    onChange={e => handleChange('hero_mostrar_pasos', e.target.checked)}
                  />
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Mostrar los 3 pasos de reserva fácil</span>
                </label>
              </div>

              {form.hero_mostrar_metricas && form.hero_mostrar_pasos && (
                <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                  <div className="field">
                    <label>Paso 1 (Métricas)</label>
                    <input
                      type="text"
                      value={form.hero_paso_1 ?? ''}
                      onChange={e => handleChange('hero_paso_1', e.target.value)}
                      placeholder="Dejar vacío para ocultar"
                      className="text-base md:text-sm min-h-[44px]"
                    />
                  </div>
                  <div className="field">
                    <label>Paso 2 (Métricas)</label>
                    <input
                      type="text"
                      value={form.hero_paso_2 ?? ''}
                      onChange={e => handleChange('hero_paso_2', e.target.value)}
                      placeholder="Dejar vacío para ocultar"
                      className="text-base md:text-sm min-h-[44px]"
                    />
                  </div>
                  <div className="field">
                    <label>Paso 3 (Métricas)</label>
                    <input
                      type="text"
                      value={form.hero_paso_3 ?? ''}
                      onChange={e => handleChange('hero_paso_3', e.target.value)}
                      placeholder="Dejar vacío para ocultar"
                      className="text-base md:text-sm min-h-[44px]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* PESTAÑA 3: GRÁFICOS & VISUALIZACIÓN INTERACTIVA (CHART.JS / 3D) */}
      {tabActiva === 'graficos' && (
        <div className="panel" style={{ background: 'var(--surface)' }}>
          <div className="panel-header" style={{ marginBottom: '1.25rem' }}>
            <div>
              <div className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
                Visualización & Gráficos Interactivos (Chart.js)
              </div>
              <div className="text-xs text-muted mt-1">
                Permite al cliente comparar gráficamente fincas y calcular presupuestos con desglose de ahorro directo.
              </div>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={form.graficos_visible ?? true}
                onChange={e => handleChange('graficos_visible', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
          </div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="field">
              <label>Título de la sección de gráficos</label>
              <input
                type="text"
                value={form.graficos_titulo || ''}
                onChange={e => handleChange('graficos_titulo', e.target.value)}
                placeholder="Análisis Visual & Calculadora de Presupuesto"
              />
            </div>

            <div className="field">
              <label>Subtítulo descriptivo</label>
              <input
                type="text"
                value={form.graficos_subtitulo || ''}
                onChange={e => handleChange('graficos_subtitulo', e.target.value)}
                placeholder="Compara capacidades, tarifas y simula tu inversión con ahorro directo en tiempo real"
              />
            </div>

            <div className="field">
              <label>Modalidad de Gráficos a mostrar al cliente</label>
              <select
                value={form.graficos_tipo || 'ambos'}
                onChange={e => handleChange('graficos_tipo', e.target.value as any)}
              >
                <option value="ambos">Ambos (Pestañas con Comparativa de Barras + Simulador Doughnut)</option>
                <option value="comparativa">Solo Comparativa de Fincas (Barras: Capacidad vs Tarifa)</option>
                <option value="presupuesto">Solo Simulador de Presupuesto (Dona: Inversión + Ahorro Directo)</option>
              </select>
            </div>

            <div
              style={{
                background: 'var(--surface-2)',
                padding: '0.65rem',
                borderRadius: 'var(--rad-sm, 12px)',
                border: '1px solid var(--border)',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
              }}
            >
              <strong style={{ color: 'var(--text)', display: 'block', marginBottom: '0.25rem' }}>
                💡 Impacto en el cliente:
              </strong>
              Los gráficos utilizan automáticamente los colores institucionales (esmeralda y dorado). El simulador resalta a los clientes el <strong>18% de ahorro directo</strong> al reservar contigo en lugar de usar plataformas externas con altas comisiones.
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* PESTAÑA 4: CATÁLOGO, COMPARADOR & PORTAL */}
      {tabActiva === 'busqueda' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {/* Configuración de Catálogo */}
          <div className="panel" style={{ background: 'var(--surface)' }}>
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              <div>
                <div className="panel-title">Catálogo de Fincas Campestres</div>
                <div className="text-xs text-muted mt-1">Controla cómo se presentan las tarjetas y tarifas.</div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.catalogo_visible}
                  onChange={e => handleChange('catalogo_visible', e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field">
                  <label>Título del Catálogo</label>
                  <input
                    type="text"
                    value={form.catalogo_titulo}
                    onChange={e => handleChange('catalogo_titulo', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Vista predeterminada para el cliente</label>
                  <select
                    value={form.catalogo_vista_predeterminada || 'grid'}
                    onChange={e => handleChange('catalogo_vista_predeterminada', e.target.value as any)}
                  >
                    <option value="grid">Cuadrícula 3D de lujo (Tarjetas interactivas con tilt)</option>
                    <option value="lista">Lista compacta ejecutiva</option>
                  </select>
                </div>
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field">
                  <label>Título del Buscador / Filtros</label>
                  <input
                    type="text"
                    value={form.filtros_titulo ?? ''}
                    onChange={e => handleChange('filtros_titulo', e.target.value)}
                    placeholder="Dejar vacío para ocultar"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>
                <div className="field">
                  <label>Subtítulo del Buscador / Filtros</label>
                  <input
                    type="text"
                    value={form.filtros_subtitulo ?? ''}
                    onChange={e => handleChange('filtros_subtitulo', e.target.value)}
                    placeholder="Dejar vacío para ocultar"
                    className="text-base md:text-sm min-h-[44px]"
                  />
                </div>
              </div>

              <div className="field">
                <label>Subtítulo del Catálogo</label>
                <input
                  type="text"
                  value={form.catalogo_subtitulo ?? ''}
                  onChange={e => handleChange('catalogo_subtitulo', e.target.value)}
                  placeholder="Dejar vacío para ocultar"
                  className="text-base md:text-sm min-h-[44px]"
                />
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.35rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.catalogo_mostrar_badges ?? true}
                    onChange={e => handleChange('catalogo_mostrar_badges', e.target.checked)}
                  />
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Mostrar insignias de estado ("Disponible", "Alta demanda")</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.catalogo_mostrar_precio_total ?? true}
                    onChange={e => handleChange('catalogo_mostrar_precio_total', e.target.checked)}
                  />
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Mostrar también precio de finca completa</span>
                </label>
              </div>
            </div>
          </div>

          {/* Comparador de Fincas */}
          <div className="panel" style={{ background: 'var(--surface)' }}>
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              <div>
                <div className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Scale size={18} style={{ color: 'var(--primary)' }} />
                  Comparador de Fincas Cara a Cara
                </div>
                <div className="text-xs text-muted mt-1">Permite a los huéspedes comparar 2 o 3 fincas simultáneamente.</div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.comparador_visible ?? true}
                  onChange={e => handleChange('comparador_visible', e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="field">
                <label>Título del Comparador</label>
                <input
                  type="text"
                  value={form.comparador_titulo || ''}
                  onChange={e => handleChange('comparador_titulo', e.target.value)}
                  placeholder="Comparador de Fincas"
                />
              </div>
              <div className="field">
                <label>Subtítulo</label>
                <input
                  type="text"
                  value={form.comparador_subtitulo || ''}
                  onChange={e => handleChange('comparador_subtitulo', e.target.value)}
                  placeholder="Analiza lado a lado las especificaciones y tarifas"
                />
              </div>
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* PESTAÑA 5: DESTACADOS / BENEFICIOS */}
      {tabActiva === 'destacados' && (
        <div className="panel" style={{ background: 'var(--surface)' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <div>
              <div className="panel-title">Información Destacada y Beneficios</div>
              <div className="text-xs text-muted mt-1">Tarjetas de propuesta de valor y tranquilidad.</div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleAddBeneficio}>
                <Plus size={14} /> Añadir Beneficio
              </button>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.destacados_visible}
                  onChange={e => handleChange('destacados_visible', e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="field">
                <label>Título de la sección</label>
                <input
                  type="text"
                  value={form.destacados_titulo}
                  onChange={e => handleChange('destacados_titulo', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Subtítulo</label>
                <input
                  type="text"
                  value={form.destacados_subtitulo}
                  onChange={e => handleChange('destacados_subtitulo', e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gap: '0.75rem', marginTop: '0.5rem' }}>
              {form.destacados_items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="admin-beneficio-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '60px 1fr 1.5fr auto',
                    gap: '0.65rem',
                    alignItems: 'center',
                    background: 'var(--surface-2)',
                    padding: '0.65rem',
                    borderRadius: 'var(--rad-xs, 8px)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <input
                    type="text"
                    value={item.icono}
                    onChange={e => handleUpdateBeneficio(idx, 'icono', e.target.value)}
                    style={{ textAlign: 'center', fontSize: '1.25rem' }}
                    title="Icono o emoji"
                  />
                  <input
                    type="text"
                    value={item.titulo}
                    onChange={e => handleUpdateBeneficio(idx, 'titulo', e.target.value)}
                    placeholder="Título del beneficio"
                  />
                  <input
                    type="text"
                    value={item.descripcion}
                    onChange={e => handleUpdateBeneficio(idx, 'descripcion', e.target.value)}
                    placeholder="Descripción"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveBeneficio(idx)}
                    className="btn btn-sm"
                    style={{ color: 'var(--danger)', padding: '0.4rem' }}
                    title="Eliminar beneficio"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* PESTAÑA 6: GASTRONOMÍA */}
      {tabActiva === 'menus' && (
        <div className="panel" style={{ background: 'var(--surface)' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <div>
              <div className="panel-title">Gastronomía y Menús Campestres</div>
              <div className="text-xs text-muted mt-1">Presentación comercial de la alimentación en el sitio público.</div>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={form.menus_visible}
                onChange={e => handleChange('menus_visible', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="field">
                <label>Título de la sección</label>
                <input
                  type="text"
                  value={form.menus_titulo}
                  onChange={e => handleChange('menus_titulo', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Insignia superior (Badge)</label>
                <input
                  type="text"
                  value={form.menus_badge_texto}
                  onChange={e => handleChange('menus_badge_texto', e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Subtítulo o descripción comercial</label>
              <textarea
                rows={2}
                value={form.menus_subtitulo}
                onChange={e => handleChange('menus_subtitulo', e.target.value)}
              />
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* PESTAÑA 7: PREGUNTAS FRECUENTES (FAQ) */}
      {tabActiva === 'faq' && (
        <div className="panel" style={{ background: 'var(--surface)' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <div>
              <div className="panel-title">Preguntas Frecuentes (FAQ)</div>
              <div className="text-xs text-muted mt-1">Resuelve dudas sobre separación, check-in y formas de pago.</div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleAddFaq}>
                <Plus size={14} /> Añadir Pregunta
              </button>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.faq_visible}
                  onChange={e => handleChange('faq_visible', e.target.checked)}
                />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="field">
                <label>Título de la sección</label>
                <input
                  type="text"
                  value={form.faq_titulo}
                  onChange={e => handleChange('faq_titulo', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Subtítulo</label>
                <input
                  type="text"
                  value={form.faq_subtitulo}
                  onChange={e => handleChange('faq_subtitulo', e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem', marginTop: '0.5rem' }}>
              {form.faq_items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{
                    background: 'var(--surface-2)',
                    padding: '0.85rem',
                    borderRadius: 'var(--rad-xs, 8px)',
                    border: '1px solid var(--border)',
                    display: 'grid',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                      Pregunta #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(idx)}
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                      title="Eliminar pregunta"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.pregunta}
                    onChange={e => handleUpdateFaq(idx, 'pregunta', e.target.value)}
                    placeholder="Escribe la pregunta..."
                    style={{ fontWeight: 600 }}
                  />
                  <textarea
                    rows={2}
                    value={item.respuesta}
                    onChange={e => handleUpdateFaq(idx, 'respuesta', e.target.value)}
                    placeholder="Escribe la respuesta clara..."
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* PESTAÑA 8: PIE DE PÁGINA */}
      {tabActiva === 'footer' && (
        <div className="panel" style={{ background: 'var(--surface)' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <div>
              <div className="panel-title">Pie de Página (Footer)</div>
              <div className="text-xs text-muted mt-1">Cierre de página, WhatsApp institucional y redes sociales.</div>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={form.footer_visible}
                onChange={e => handleChange('footer_visible', e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="field">
              <label>Título / Nombre Institucional</label>
              <input
                type="text"
                value={form.footer_titulo}
                onChange={e => handleChange('footer_titulo', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Subtítulo o descripción de pie de página</label>
              <textarea
                rows={2}
                value={form.footer_subtitulo}
                onChange={e => handleChange('footer_subtitulo', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Llamada a la acción (WhatsApp)</label>
              <input
                type="text"
                value={form.footer_whatsapp_cta}
                onChange={e => handleChange('footer_whatsapp_cta', e.target.value)}
              />
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}

      {/* ─── MODAL SIMULADOR DE VISTA PREVIA EN VIVO ─── */}
      {modalPreviewOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '0.65rem',
          }}
          onClick={() => setModalPreviewOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: previewDevice === 'mobile' ? 'min(95vw, 420px)' : '95%',
              maxWidth: '1200px',
              height: '92vh',
              background: 'var(--bg)',
              borderRadius: 'var(--rad-md, 18px)',
              border: '2px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'var(--sh-lg)',
              overflow: 'hidden',
              transition: 'width 0.3s ease',
            }}
          >
            {/* Barra de control del simulador */}
            <div
              style={{
                padding: '0.75rem 1.25rem',
                background: 'var(--surface)',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text)' }}>
                  Simulador en Tiempo Real
                </span>
                <span className="status-badge s-info" style={{ fontSize: '0.68rem' }}>
                  {form.orden_secciones.filter(esVisible).length} secciones activas
                </span>
              </div>

              {/* Selector de Dispositivo */}
              <div style={{ display: 'flex', gap: '0.35rem', background: 'var(--surface-2)', padding: '0.2rem', borderRadius: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  style={{
                    padding: '0.3rem 0.65rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: previewDevice === 'desktop' ? 'var(--primary)' : 'transparent',
                    color: previewDevice === 'desktop' ? '#fff' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Monitor size={14} /> Escritorio
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  style={{
                    padding: '0.3rem 0.65rem',
                    borderRadius: '6px',
                    border: 'none',
                    background: previewDevice === 'mobile' ? 'var(--primary)' : 'transparent',
                    color: previewDevice === 'mobile' ? '#fff' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <Smartphone size={14} /> Móvil
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={async () => {
                    await handleGuardar();
                    setModalPreviewOpen(false);
                  }}
                >
                  <Save size={14} /> Aplicar Cambios
                </button>
                <button
                  type="button"
                  onClick={() => setModalPreviewOpen(false)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Contenido Simulado con Scroll */}
            <div style={{ flexGrow: 1, overflowY: 'auto', padding: '1.25rem' }}>
              {/* Banner Simulado */}
              {form.banner_visible && (
                <div
                  style={{
                    padding: '0.65rem 1rem',
                    background: 'var(--primary-bg)',
                    color: 'var(--primary-h)',
                    borderRadius: '8px',
                    textAlign: 'center',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    marginBottom: '1rem',
                  }}
                >
                  {form.banner_texto}
                </div>
              )}

              {/* Hero Simulado */}
              {form.hero_visible && (() => {
                const previewEstilo = form.hero_imagen_estilo || 'inmersiva';
                const previewIsInmersiva = Boolean(form.hero_imagen_url) && previewEstilo === 'inmersiva';
                return (
                <div
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    padding: '1.5rem',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--rad-md, 16px)',
                    marginBottom: '1rem',
                    display: 'grid',
                    gridTemplateColumns:
                      previewDevice === 'desktop' && form.hero_imagen_url && previewEstilo === 'vitrina'
                        ? '1.05fr 0.95fr'
                        : '1fr',
                    gap: '1rem',
                    alignItems: 'center',
                  }}
                >
                  {previewIsInmersiva && form.hero_imagen_url && (
                    <>
                      <img
                        src={form.hero_imagen_url}
                        alt=""
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: resolveHeroObjectPosition(form.hero_imagen_posicion),
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(105deg, rgba(16,15,13,0.82) 0%, rgba(16,15,13,0.48) 100%)',
                        }}
                      />
                    </>
                  )}
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: previewIsInmersiva ? '220px' : 'auto',
                        textAlign: previewIsInmersiva ? 'left' : (form.hero_imagen_url ? 'left' : 'center'),
                        gap: '0.85rem',
                      }}
                    >
                      {previewIsInmersiva && ((form.hero_badge_ubicacion ?? '').trim() || (form.hero_imagen_subtitulo ?? '').trim()) && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {(form.hero_badge_ubicacion ?? '').trim() && (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                padding: '0.2rem 0.55rem',
                                borderRadius: '999px',
                                background: 'rgba(20,18,16,0.48)',
                                border: '1px solid rgba(255,255,255,0.22)',
                                color: '#fdfcf8',
                              }}
                            >
                              {form.hero_badge_ubicacion}
                            </span>
                          )}
                          {(form.hero_imagen_subtitulo ?? '').trim() && (
                            <span
                              style={{
                                marginLeft: 'auto',
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                padding: '0.22rem 0.6rem',
                                borderRadius: '999px',
                                background: 'rgba(20,18,16,0.58)',
                                border: '1px solid var(--accent)',
                                color: '#fdfcf8',
                              }}
                            >
                              {form.hero_imagen_subtitulo}
                            </span>
                          )}
                        </div>
                      )}
                      {((form.hero_eyebrow ?? '').trim() || (!previewIsInmersiva && ((form.hero_badge_ubicacion ?? '').trim() || (form.hero_imagen_subtitulo ?? '').trim()))) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', justifyContent: form.hero_imagen_url ? 'flex-start' : 'center' }}>
                          {(form.hero_eyebrow ?? '').trim() && (
                            <span
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                color: previewIsInmersiva ? '#fdfcf8' : 'var(--primary)',
                                textTransform: 'uppercase',
                              }}
                            >
                              {form.hero_eyebrow}
                            </span>
                          )}
                          {!previewIsInmersiva && (form.hero_badge_ubicacion ?? '').trim() && (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                padding: '0.15rem 0.5rem',
                                borderRadius: '999px',
                                background: 'var(--surface-2)',
                                border: '1px solid var(--border)',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {form.hero_badge_ubicacion}
                            </span>
                          )}
                          {!previewIsInmersiva && (form.hero_imagen_subtitulo ?? '').trim() && (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                padding: '0.15rem 0.5rem',
                                borderRadius: '999px',
                                background: 'var(--surface-2)',
                                border: '1px solid var(--accent)',
                                color: 'var(--text)',
                              }}
                            >
                              {form.hero_imagen_subtitulo}
                            </span>
                          )}
                        </div>
                      )}
                      {(form.hero_titulo ?? '').trim() && (
                        <h1
                          style={{
                            fontSize: previewDevice === 'mobile' ? '1.45rem' : '2rem',
                            margin: ((form.hero_eyebrow ?? '').trim() || (form.hero_badge_ubicacion ?? '').trim()) ? '0.45rem 0' : '0 0 0.45rem 0',
                            fontWeight: 800,
                            color: previewIsInmersiva ? '#fdfcf8' : 'var(--text)',
                          }}
                        >
                          {form.hero_titulo}
                        </h1>
                      )}
                      {(form.hero_subtitulo ?? '').trim() && (
                        <p
                          style={{
                            fontSize: '0.86rem',
                            color: previewIsInmersiva
                              ? 'rgba(245,242,235,0.88)'
                              : 'var(--text-muted)',
                            maxWidth: '580px',
                            margin: form.hero_imagen_url ? '0 0 1rem 0' : '0 auto 1.15rem auto',
                          }}
                        >
                          {form.hero_subtitulo}
                        </p>
                      )}
                      {((form.hero_cta_texto ?? '').trim() ||
                        (form.hero_cta_presupuesto_texto ?? '').trim() ||
                        (form.hero_cta_secundario_texto ?? '').trim()) && (
                        <div
                          style={{
                            marginTop: previewIsInmersiva ? 'auto' : 0,
                            display: 'flex',
                            gap: '0.5rem',
                            flexWrap: previewIsInmersiva ? 'nowrap' : 'wrap',
                            overflowX: previewIsInmersiva ? 'auto' : 'visible',
                            justifyContent: previewIsInmersiva ? 'flex-start' : (form.hero_imagen_url ? 'flex-start' : 'center'),
                          }}
                        >
                          {(form.hero_cta_texto ?? '').trim() && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={previewIsInmersiva ? { borderRadius: '999px', background: 'rgba(26,107,94,0.72)', backdropFilter: 'blur(10px)', border: '1px solid rgba(110,210,195,0.4)', whiteSpace: 'nowrap' } : undefined}
                            >
                              {form.hero_cta_texto}
                            </button>
                          )}
                          {(form.hero_cta_presupuesto_texto ?? '').trim() && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={previewIsInmersiva ? { borderRadius: '999px', background: 'rgba(16,15,13,0.48)', backdropFilter: 'blur(10px)', borderColor: 'rgba(255,255,255,0.22)', color: '#fdfcf8', whiteSpace: 'nowrap' } : undefined}
                            >
                              {form.hero_cta_presupuesto_texto}
                            </button>
                          )}
                          {(form.hero_cta_secundario_texto ?? '').trim() && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={previewIsInmersiva ? { borderRadius: '999px', background: 'rgba(16,15,13,0.48)', backdropFilter: 'blur(10px)', borderColor: 'rgba(255,255,255,0.22)', color: '#fdfcf8', whiteSpace: 'nowrap' } : undefined}
                            >
                              {form.hero_cta_secundario_texto}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  {form.hero_imagen_url && !previewIsInmersiva && (
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        height: previewDevice === 'mobile' ? '170px' : '210px',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        border: '1px solid var(--border)',
                        order: previewDevice === 'mobile' ? -1 : 0,
                      }}
                    >
                      <img
                        src={form.hero_imagen_url}
                        alt=""
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: resolveHeroObjectPosition(form.hero_imagen_posicion),
                        }}
                      />
                    </div>
                  )}
                </div>
                );
              })()}

              {/* Lista de Secciones Configuradas */}
              <div style={{ display: 'grid', gap: '1rem' }}>
                {form.orden_secciones
                  .filter(s => s !== 'banner' && s !== 'hero' && esVisible(s))
                  .map(sec => {
                    const info = SECCIONES_INFO[sec];
                    return (
                      <div
                        key={sec}
                        style={{
                          padding: '1.25rem',
                          background: 'var(--surface)',
                          border: '1.5px dashed var(--border)',
                          borderRadius: 'var(--rad-sm, 12px)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span style={{ color: 'var(--primary)' }}>{info?.icon}</span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>
                              {info?.label || sec}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                              {info?.desc || ''}
                            </div>
                          </div>
                        </div>
                        <span className="status-badge s-avail" style={{ fontSize: '0.68rem' }}>
                          Sección Activa
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Imagen Protagonista del Hero con Vista Previa Dual PC / Móvil */}
          <HeroImageConfigCard
            imagenUrl={heroImgCtrl.imagenUrl}
            urlInput={heroImgCtrl.urlInput}
            onUrlInputChange={heroImgCtrl.setUrlInput}
            subtituloImagen={heroImgCtrl.subtituloImagen}
            subtituloInput={heroImgCtrl.subtituloInput}
            onSubtituloInputChange={heroImgCtrl.setSubtituloInput}
            onGuardarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen()}
            onLimpiarSubtitulo={() => heroImgCtrl.handleGuardarSubtituloImagen('')}
            guardandoSubtitulo={heroImgCtrl.guardandoSubtitulo}
            estilo={heroImgCtrl.estilo}
            posicion={heroImgCtrl.posicion}
            contraste={heroImgCtrl.contraste}
            onEstiloChange={heroImgCtrl.handleChangeEstilo}
            onPosicionChange={heroImgCtrl.handleChangePosicion}
            onContrasteChange={heroImgCtrl.handleChangeContraste}
            subiendo={heroImgCtrl.subiendo}
            guardandoUrl={heroImgCtrl.guardandoUrl}
            infoOptimizacion={heroImgCtrl.infoOptimizacion}
            onSubirImagen={heroImgCtrl.handleSubirImagen}
            onGuardarUrlManual={heroImgCtrl.handleGuardarUrlManual}
            onEliminarImagen={heroImgCtrl.handleEliminarImagen}
            previewEyebrow={form.hero_eyebrow ?? ''}
            previewTitulo={form.hero_titulo ?? ''}
            previewUbicacion={form.hero_badge_ubicacion ?? ''}
            previewCtaTexto={form.hero_cta_texto ?? ''}
          />
        </div>
      )}
    </div>
  );
};
