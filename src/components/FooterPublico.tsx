import React from 'react';
import {
  MapPin, Phone, Mail, MessageCircle, ShieldCheck, Heart,
  Instagram, Facebook
} from 'lucide-react';
import type { ConfiguracionGeneral } from '../types';
import { ScrollReveal, ScrollStaggerGroup, ScrollStaggerItem } from './motion/ScrollReveal';

interface FooterPublicoProps {
  visible: boolean;
  titulo?: string;
  subtitulo?: string;
  whatsappCta?: string;
  configuracion?: ConfiguracionGeneral;
  waNumber: string;
}

export const FooterPublico: React.FC<FooterPublicoProps> = ({
  visible,
  titulo,
  subtitulo,
  whatsappCta,
  configuracion,
  waNumber,
}) => {
  if (!visible) return null;

  const nombreEmpresa = titulo !== undefined
    ? (titulo.trim() || configuracion?.nombre_empresa || 'Paraíso Terrenal')
    : (configuracion?.nombre_empresa || 'Paraíso Terrenal');
  const descEmpresa = subtitulo !== undefined
    ? subtitulo.trim()
    : (configuracion?.eslogan || 'Fincas de Alquiler · Experiencias exclusivas y descanso en Santa Elena, El Cerrito, Valle del Cauca.');
  const whatsappTexto = whatsappCta !== undefined
    ? whatsappCta.trim()
    : 'Resuelve tus dudas al instante con nuestros asesores de reservas campestres.';
  const tel = configuracion?.telefono || '+57 317 682 7093';
  const email = configuracion?.correo || 'reservas@fincascampestres.com';
  const dir = configuracion?.direccion || 'Santa Elena, El Cerrito, Valle del Cauca';
  const redes = configuracion?.redes_sociales;

  const currentYear = new Date().getFullYear();

  return (
    <ScrollReveal
      as="footer"
      variant="slide-up"
      style={{
        marginTop: '4rem',
        borderTop: '1px solid var(--border)',
        background: 'var(--surface)',
        padding: '3rem 1.5rem 2rem 1.5rem',
        borderRadius: 'var(--rad-lg) var(--rad-lg) 0 0',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.02)',
      }}
    >
      <ScrollStaggerGroup
        staggerDelay={0.08}
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
          gap: '2.5rem',
          marginBottom: '2.5rem',
        }}
      >
        {/* Columna 1: Empresa & Propuesta */}
        <ScrollStaggerItem variant="slide-up">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'linear-gradient(145deg, #FFFDF9 0%, #FAF6EC 100%)',
                border: '1.5px solid color-mix(in srgb, var(--accent) 45%, var(--border))',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                boxShadow: '0 3px 10px rgba(212, 146, 74, 0.14)',
                flexShrink: 0,
              }}
            >
              <img
                src="./logo.png?v=2"
                alt={nombreEmpresa}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                loading="lazy"
              />
            </div>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                fontWeight: 700,
                color: 'var(--text)',
              }}
            >
              {nombreEmpresa}
            </span>
          </div>

          {descEmpresa && (
            <p
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                marginBottom: '1rem',
              }}
            >
              {descEmpresa}
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--success)', fontSize: '0.76rem', fontWeight: 600 }}>
            <ShieldCheck size={16} /> Reservas verificadas y soporte directo
          </div>
        </ScrollStaggerItem>

        {/* Columna 2: Contacto & Ubicación */}
        <ScrollStaggerItem variant="slide-up">
          <h4
            style={{
              fontFamily: 'var(--font-dashboard)',
              fontSize: '0.92rem',
              fontWeight: 700,
              letterSpacing: '-0.01em',
              marginBottom: '0.85rem',
              color: 'var(--text)',
            }}
          >
            Contacto & Ubicación
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span>{dir}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span>{tel}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span>{email}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageCircle size={15} style={{ color: 'var(--success)', flexShrink: 0 }} />
              <span>WhatsApp Directo: +{waNumber}</span>
            </div>
          </div>
        </ScrollStaggerItem>

        {/* Columna 3: Atención WhatsApp y Redes */}
        <ScrollStaggerItem variant="zoom-in">
          <h4
            style={{
              fontFamily: 'var(--font-dashboard)',
              fontSize: '0.92rem',
              fontWeight: 700,
              letterSpacing: '-0.01em',
              marginBottom: '0.85rem',
              color: 'var(--text)',
            }}
          >
            ¿Hablamos por WhatsApp?
          </h4>

          {whatsappTexto && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '0.85rem' }}>
              {whatsappTexto}
            </p>
          )}

          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent('¡Hola! Me gustaría recibir información y asesoría para alquilar una finca campestre.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1rem' }}
          >
            <MessageCircle size={15} /> Chatear con un asesor
          </a>

          {/* Redes sociales */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {redes?.instagram && (
              <a
                href={redes.instagram}
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--surface-2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                }}
              >
                <Instagram size={15} />
              </a>
            )}
            {redes?.facebook && (
              <a
                href={redes.facebook}
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--surface-2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                }}
              >
                <Facebook size={15} />
              </a>
            )}
          </div>
        </ScrollStaggerItem>
      </ScrollStaggerGroup>

      {/* Franja de créditos y copyright */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          paddingTop: '1.2rem',
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.8rem',
          fontSize: '0.75rem',
          color: 'var(--text-faint)',
        }}
      >
        <div>
          © {currentYear} {nombreEmpresa}. Todos los derechos reservados.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          Hecho con <Heart size={12} style={{ color: 'var(--danger)', fill: 'var(--danger)' }} /> para el turismo campestre en Colombia
        </div>
      </div>
    </ScrollReveal>
  );
};
