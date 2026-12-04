import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MessageCircle } from 'lucide-react';
import { useClientStore } from '../store/useClientStore';

interface MobileClientActionBarProps {
  visible: boolean;
  waNumber: string;
  onExploreClick: () => void;
}

/**
 * Barra de conversión rápida exclusiva para dispositivos móviles (< 768px).
 * Aparece suavemente al superar el Hero para mantener los CTAs clave en la zona del pulgar,
 * ocultándose automáticamente si el comparador o la barra admin flotante están activos.
 */
export const MobileClientActionBar: React.FC<MobileClientActionBarProps> = React.memo(({
  visible,
  waNumber,
  onExploreClick,
}) => {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const fincasCompararCount = useClientStore((s) => s.fincasComparar.length);

  useEffect(() => {
    if (!visible || typeof window === 'undefined') {
      setScrolledPastHero(false);
      return;
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolledPastHero(window.scrollY > 420);
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [visible]);

  const shouldShow = visible && scrolledPastHero && fincasCompararCount === 0;
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    '¡Hola! Estoy revisando las fincas campestres y me gustaría recibir asesoría para reservar.'
  )}`;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 28, scale: 0.95 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mobile-client-sticky-bar md:hidden"
          role="region"
          aria-label="Accesos rápidos de reserva móvil"
        >
          <button
            type="button"
            onClick={onExploreClick}
            className="mobile-sticky-btn mobile-sticky-btn--explore min-h-[44px] active:scale-[0.98]"
          >
            <Search size={15} />
            <span>Ver Fincas</span>
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-sticky-btn mobile-sticky-btn--wa min-h-[44px] active:scale-[0.98]"
          >
            <MessageCircle size={15} />
            <span>Asesoría WhatsApp</span>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

MobileClientActionBar.displayName = 'MobileClientActionBar';
