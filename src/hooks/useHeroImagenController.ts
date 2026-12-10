import { useState, useCallback, useEffect } from 'react';
import type { ChangeEvent } from 'react';
import { supabase } from '../services/supabase';
import { optimizarImagen, formatearBytes } from '../utils/imageOptimizer';
import type {
  ContenidoSitio,
  HeroImagenEstilo,
  HeroImagenPosicion,
  HeroImagenContraste,
} from '../types';

interface UseHeroImagenControllerParams {
  imagenActual?: string | null;
  subtituloActual?: string | null;
  estiloActual?: HeroImagenEstilo;
  posicionActual?: HeroImagenPosicion;
  contrasteActual?: HeroImagenContraste;
  onGuardarContenido?: (datos: Partial<ContenidoSitio>) => Promise<{ success: boolean; error?: string }>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

/**
 * Controlador desacoplado (Capa 2) para gestionar la imagen protagonista del Hero
 * del panel del cliente: optimización WebP en navegador, carga a Supabase Storage
 * (bucket `finca-imagenes`), ajustes de estilo/encuadre/contraste y persistencia
 * reactiva en `contenido_sitio` con actualización optimista.
 */
export function useHeroImagenController({
  imagenActual,
  subtituloActual,
  estiloActual = 'inmersiva',
  posicionActual = 'center',
  contrasteActual = 'medio',
  onGuardarContenido,
  showToast,
}: UseHeroImagenControllerParams) {
  const [imagenUrl, setImagenUrl] = useState<string>(imagenActual || '');
  const [urlInput, setUrlInput] = useState<string>(imagenActual || '');
  const [subtituloImagen, setSubtituloImagen] = useState<string>(subtituloActual || '');
  const [subtituloInput, setSubtituloInput] = useState<string>(subtituloActual || '');
  const [estilo, setEstilo] = useState<HeroImagenEstilo>(estiloActual || 'inmersiva');
  const [posicion, setPosicion] = useState<HeroImagenPosicion>(posicionActual || 'center');
  const [contraste, setContraste] = useState<HeroImagenContraste>(contrasteActual || 'medio');
  const [subiendo, setSubiendo] = useState<boolean>(false);
  const [guardandoUrl, setGuardandoUrl] = useState<boolean>(false);
  const [guardandoSubtitulo, setGuardandoSubtitulo] = useState<boolean>(false);
  const [infoOptimizacion, setInfoOptimizacion] = useState<string | null>(null);

  useEffect(() => {
    const normalizada = imagenActual || '';
    setImagenUrl(normalizada);
    setUrlInput(normalizada);
  }, [imagenActual]);

  useEffect(() => {
    const normalizado = subtituloActual || '';
    setSubtituloImagen(normalizado);
    setSubtituloInput(normalizado);
  }, [subtituloActual]);

  useEffect(() => {
    setEstilo(estiloActual || 'inmersiva');
  }, [estiloActual]);

  useEffect(() => {
    setPosicion(posicionActual || 'center');
  }, [posicionActual]);

  useEffect(() => {
    setContraste(contrasteActual || 'medio');
  }, [contrasteActual]);

  const persistirUrl = useCallback(
    async (nuevaUrl: string, mensajeExito: string) => {
      if (!onGuardarContenido) {
        showToast('No hay conexión con el servicio de contenido del sitio.', 'error');
        return false;
      }

      const prevUrl = imagenUrl;
      setImagenUrl(nuevaUrl);
      setUrlInput(nuevaUrl);

      const res = await onGuardarContenido({ hero_imagen_url: nuevaUrl });
      if (!res.success) {
        setImagenUrl(prevUrl);
        setUrlInput(prevUrl);
        showToast(res.error || 'No se pudo guardar la imagen en la base de datos', 'error');
        return false;
      }

      showToast(mensajeExito, 'success');
      return true;
    },
    [imagenUrl, onGuardarContenido, showToast]
  );

  const handleSubirImagen = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showToast('Por favor selecciona un archivo de imagen válido (JPG, PNG o WebP).', 'error');
        return;
      }

      setSubiendo(true);
      setInfoOptimizacion(null);

      try {
        const opt = await optimizarImagen(file, {
          format: 'image/webp',
          maxWidth: 1920,
          maxHeight: 1200,
          quality: 0.88,
        });

        const fileToUpload = opt.file;
        const mimeType = fileToUpload.type || 'image/webp';
        const ext = mimeType.includes('webp')
          ? 'webp'
          : fileToUpload.name.split('.').pop()?.toLowerCase() || 'jpg';
        const path = `hero/hero_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('finca-imagenes')
          .upload(path, fileToUpload, { upsert: false, contentType: mimeType });

        if (uploadError) {
          console.error('[useHeroImagenController] Error subiendo imagen a Storage:', uploadError);
          showToast(`Error al subir la imagen: ${uploadError.message}`, 'error');
          return;
        }

        const { data: urlData } = supabase.storage.from('finca-imagenes').getPublicUrl(path);
        const publicUrl = urlData?.publicUrl;

        if (!publicUrl) {
          showToast('No se pudo obtener la URL pública de la imagen subida.', 'error');
          return;
        }

        const resumen = `${formatearBytes(opt.originalSize)} ➔ ${formatearBytes(opt.optimizedSize)}`;
        setInfoOptimizacion(`Optimizada a WebP (${resumen})`);

        await persistirUrl(publicUrl, 'Imagen del Hero subida y vinculada al panel cliente ✨');
      } catch (err: any) {
        console.error('[useHeroImagenController] Excepción procesando imagen:', err);
        showToast(err?.message || 'Error al procesar la imagen seleccionada', 'error');
      } finally {
        setSubiendo(false);
      }
    },
    [persistirUrl, showToast]
  );

  const handleGuardarUrlManual = useCallback(async () => {
    const limpia = urlInput.trim();
    if (!limpia) {
      showToast('Ingresa una URL válida o sube una imagen desde tu dispositivo.', 'info');
      return;
    }
    setGuardandoUrl(true);
    try {
      setInfoOptimizacion(null);
      await persistirUrl(limpia, 'URL de imagen del Hero guardada correctamente');
    } finally {
      setGuardandoUrl(false);
    }
  }, [persistirUrl, showToast, urlInput]);

  const handleEliminarImagen = useCallback(async () => {
    setGuardandoUrl(true);
    try {
      setInfoOptimizacion(null);
      await persistirUrl('', 'Imagen del Hero retirada del panel cliente');
    } finally {
      setGuardandoUrl(false);
    }
  }, [persistirUrl]);

  const handleChangeEstilo = useCallback(
    async (nuevoEstilo: HeroImagenEstilo) => {
      if (nuevoEstilo === estilo) return;
      const prev = estilo;
      setEstilo(nuevoEstilo);
      if (!onGuardarContenido) return;

      const res = await onGuardarContenido({ hero_imagen_estilo: nuevoEstilo });
      if (!res.success) {
        setEstilo(prev);
        showToast(res.error || 'No se pudo actualizar el estilo del Hero', 'error');
      } else {
        showToast('Estilo visual del Hero actualizado al instante', 'success');
      }
    },
    [estilo, onGuardarContenido, showToast]
  );

  const handleChangePosicion = useCallback(
    async (nuevaPosicion: HeroImagenPosicion) => {
      if (nuevaPosicion === posicion) return;
      const prev = posicion;
      setPosicion(nuevaPosicion);
      if (!onGuardarContenido) return;

      const res = await onGuardarContenido({ hero_imagen_posicion: nuevaPosicion });
      if (!res.success) {
        setPosicion(prev);
        showToast(res.error || 'No se pudo actualizar el encuadre', 'error');
      } else {
        showToast('Encuadre de imagen actualizado', 'success');
      }
    },
    [onGuardarContenido, posicion, showToast]
  );

  const handleChangeContraste = useCallback(
    async (nuevoContraste: HeroImagenContraste) => {
      if (nuevoContraste === contraste) return;
      const prev = contraste;
      setContraste(nuevoContraste);
      if (!onGuardarContenido) return;

      const res = await onGuardarContenido({ hero_imagen_contraste: nuevoContraste });
      if (!res.success) {
        setContraste(prev);
        showToast(res.error || 'No se pudo actualizar la veladura de contraste', 'error');
      } else {
        showToast('Contraste del Hero ajustado', 'success');
      }
    },
    [contraste, onGuardarContenido, showToast]
  );

  const handleGuardarSubtituloImagen = useCallback(
    async (valorExplicito?: string) => {
      if (!onGuardarContenido) {
        showToast('No hay conexión con el servicio de contenido del sitio.', 'error');
        return false;
      }

      const nuevoSubtitulo = (valorExplicito !== undefined ? valorExplicito : subtituloInput).trim();
      const prevSubtitulo = subtituloImagen;

      setGuardandoSubtitulo(true);
      setSubtituloImagen(nuevoSubtitulo);
      setSubtituloInput(nuevoSubtitulo);

      try {
        const res = await onGuardarContenido({ hero_imagen_subtitulo: nuevoSubtitulo });
        if (!res.success) {
          setSubtituloImagen(prevSubtitulo);
          setSubtituloInput(prevSubtitulo);
          showToast(res.error || 'No se pudo guardar el subtítulo de la imagen', 'error');
          return false;
        }
        showToast(
          nuevoSubtitulo
            ? `Finca destacada actualizada: "${nuevoSubtitulo}" ✨`
            : 'Subtítulo de la portada ocultado',
          'success'
        );
        return true;
      } finally {
        setGuardandoSubtitulo(false);
      }
    },
    [onGuardarContenido, showToast, subtituloImagen, subtituloInput]
  );

  return {
    imagenUrl,
    urlInput,
    setUrlInput,
    subtituloImagen,
    subtituloInput,
    setSubtituloInput,
    estilo,
    posicion,
    contraste,
    subiendo,
    guardandoUrl,
    guardandoSubtitulo,
    infoOptimizacion,
    handleSubirImagen,
    handleGuardarUrlManual,
    handleEliminarImagen,
    handleGuardarSubtituloImagen,
    handleChangeEstilo,
    handleChangePosicion,
    handleChangeContraste,
  };
}
