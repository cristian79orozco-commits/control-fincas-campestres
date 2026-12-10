-- =====================================================================
-- ACTUALIZACIÓN QUIRÚRGICA: CONFIGURACIÓN VISUAL DE IMAGEN HERO CLIENTE
-- =====================================================================
-- Ejecuta este script en Supabase SQL Editor para persistir directamente
-- en la tabla contenido_sitio las opciones de encuadre, estilo y contraste
-- de la imagen protagonista del Hero.
-- (La app también respalda estas opciones automáticamente en configuracion_general).
-- =====================================================================

ALTER TABLE public.contenido_sitio
  ADD COLUMN IF NOT EXISTS hero_imagen_url TEXT,
  ADD COLUMN IF NOT EXISTS hero_imagen_subtitulo TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS hero_imagen_estilo TEXT DEFAULT 'inmersiva',
  ADD COLUMN IF NOT EXISTS hero_imagen_posicion TEXT DEFAULT 'center',
  ADD COLUMN IF NOT EXISTS hero_imagen_contraste TEXT DEFAULT 'medio';

GRANT ALL ON public.contenido_sitio TO anon, authenticated, service_role;
