import React from 'react';
import {
  motion,
  useScroll,
  useSpring,
  type Variants,
  type Transition,
} from 'framer-motion';

export type ScrollRevealVariant =
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'zoom-in'
  | 'zoom-subtle';

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const VARIANT_MAP: Record<ScrollRevealVariant, { hidden: any; visible: any }> = {
  'slide-up': {
    hidden: { opacity: 0, y: 48 },
    visible: { opacity: 1, y: 0 },
  },
  'slide-down': {
    hidden: { opacity: 0, y: -36 },
    visible: { opacity: 1, y: 0 },
  },
  'slide-left': {
    hidden: { opacity: 0, x: 44 },
    visible: { opacity: 1, x: 0 },
  },
  'slide-right': {
    hidden: { opacity: 0, x: -44 },
    visible: { opacity: 1, x: 0 },
  },
  'zoom-in': {
    hidden: { opacity: 0, scale: 0.86, y: 34 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  'zoom-subtle': {
    hidden: { opacity: 0, scale: 0.92, y: 30 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
};

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: ScrollRevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  /** Porcentaje visible para disparar la animación */
  amount?: number;
  as?: 'div' | 'section' | 'article' | 'footer' | 'aside';
}

/**
 * Contenedor animado al hacer scroll (Capa 1 visual, 60 FPS GPU-only).
 * Utiliza únicamente `transform` y `opacity` con un `margin` inferior negativo
 * para que el deslizamiento y zoom ocurran claramente dentro del campo visual.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = React.memo(({
  children,
  variant = 'slide-up',
  delay = 0,
  duration = 0.85,
  className,
  style,
  id,
  amount = 0.14,
  as = 'div',
}) => {
  const MotionTag = motion[as] as typeof motion.div;
  const preset = VARIANT_MAP[variant];
  const transition: Transition = {
    duration,
    delay,
    ease: LUXURY_EASE,
  };

  return (
    <MotionTag
      id={id}
      initial={preset.hidden}
      whileInView={preset.visible}
      viewport={{ once: true, amount, margin: '0px 0px -45px 0px' }}
      transition={transition}
      className={className}
      style={{
        willChange: 'transform, opacity',
        ...style,
      }}
    >
      {children}
    </MotionTag>
  );
});

ScrollReveal.displayName = 'ScrollReveal';

interface ScrollStaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  staggerDelay?: number;
  amount?: number;
}

const createStaggerVariants = (staggerDelay: number): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: 0.06,
    },
  },
});

/**
 * Orquestador de cascada (stagger) para listas, grids de tarjetas o columnas.
 */
export const ScrollStaggerGroup: React.FC<ScrollStaggerGroupProps> = React.memo(({
  children,
  className,
  style,
  staggerDelay = 0.11,
  amount = 0.1,
}) => {
  const variants = React.useMemo(() => createStaggerVariants(staggerDelay), [staggerDelay]);

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount, margin: '0px 0px -40px 0px' }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
});

ScrollStaggerGroup.displayName = 'ScrollStaggerGroup';

interface ScrollStaggerItemProps {
  children: React.ReactNode;
  variant?: ScrollRevealVariant;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Ítem hijo dentro de `ScrollStaggerGroup` con efecto deslizante o zoom perceptible.
 */
export const ScrollStaggerItem: React.FC<ScrollStaggerItemProps> = React.memo(({
  children,
  variant = 'zoom-in',
  duration = 0.78,
  className,
  style,
}) => {
  const preset = VARIANT_MAP[variant];
  const itemVariants: Variants = React.useMemo(
    () => ({
      hidden: preset.hidden,
      visible: {
        ...preset.visible,
        transition: { duration, ease: LUXURY_EASE },
      },
    }),
    [preset, duration]
  );

  return (
    <motion.div
      variants={itemVariants}
      className={className}
      style={{
        willChange: 'transform, opacity',
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
});

ScrollStaggerItem.displayName = 'ScrollStaggerItem';

/**
 * Barra superior minimalista de progreso de lectura al hacer scroll en el portal del cliente.
 */
export const ScrollProgressBar: React.FC = React.memo(() => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: '0% 50%',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        zIndex: 120,
        background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)',
        pointerEvents: 'none',
        boxShadow: '0 0 10px color-mix(in srgb, var(--accent) 45%, transparent)',
      }}
    />
  );
});

ScrollProgressBar.displayName = 'ScrollProgressBar';
