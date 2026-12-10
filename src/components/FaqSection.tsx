import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import type { FaqItem } from '../types';
import { ScrollReveal, ScrollStaggerGroup, ScrollStaggerItem } from './motion/ScrollReveal';

interface FaqSectionProps {
  visible: boolean;
  titulo: string;
  subtitulo: string;
  items: FaqItem[];
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  visible,
  titulo,
  subtitulo,
  items,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!visible || !items || items.length === 0) return null;

  const toggleItem = (idx: number) => {
    setOpenIndex(prev => (prev === idx ? null : idx));
  };

  const tituloLimpio = (titulo ?? '').trim();
  const subtituloLimpio = (subtitulo ?? '').trim();

  return (
    <section className="faq-section" style={{ margin: '2.5rem 0' }}>
      {(tituloLimpio || subtituloLimpio) && (
        <ScrollReveal variant="slide-up" className="sec-header" style={{ marginBottom: '1.2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {tituloLimpio && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HelpCircle size={20} style={{ color: 'var(--primary)' }} />
              <h2 className="sec-title" style={{ fontSize: 'var(--text-lg)', fontWeight: 700, margin: 0 }}>
                {tituloLimpio}
              </h2>
            </div>
          )}
          {subtituloLimpio && (
            <p className="sec-sub" style={{ maxWidth: '640px', margin: tituloLimpio ? '0.3rem auto 0 auto' : '0 auto' }}>
              {subtituloLimpio}
            </p>
          )}
        </ScrollReveal>
      )}

      <ScrollStaggerGroup
        staggerDelay={0.06}
        style={{
          maxWidth: '840px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <ScrollStaggerItem key={item.id || idx} variant="slide-up">
            <div
              style={{
                border: `1px solid ${isOpen ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 'var(--rad-xs, 12px)',
                background: isOpen ? 'var(--surface)' : 'var(--surface-2)',
                boxShadow: isOpen ? '0 4px 18px rgba(212, 146, 74, 0.08)' : 'none',
                overflow: 'hidden',
                transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                style={{
                  width: '100%',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 'var(--text-sm)',
                  color: 'var(--text)',
                }}
              >
                <span>{item.pregunta}</span>
                <span style={{ color: 'var(--primary)', flexShrink: 0 }}>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </span>
              </button>

              <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    overflow: 'hidden',
                    borderTop: '1px solid var(--border)',
                    background: 'var(--surface)',
                  }}
                >
                  <div
                    style={{
                      padding: '0 1.25rem 1.1rem 1.25rem',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                      lineHeight: 1.6,
                    }}
                  >
                    <p style={{ margin: '0.6rem 0 0 0' }}>{item.respuesta}</p>
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </div>
            </ScrollStaggerItem>
          );
        })}
      </ScrollStaggerGroup>
    </section>
  );
};
