import React from 'react';
import { Mail, Phone, MapPin, Briefcase, Lock, User } from 'lucide-react';

interface FooterProps {
  onPageChange?: (page: 'home' | 'works' | 'services' | 'about' | 'contact' | 'careers' | 'admin' | 'employee') => void;
}

const FOOTER_STYLES = `
  .thm-footer {
    position: relative;
    border-top: 1px solid rgba(242, 31, 12, 0.15);
    background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.6));
    backdrop-filter: blur(8px);
    padding: 2.5rem 1.5rem 1.75rem;
    z-index: 10;
  }
  .thm-footer-inner {
    max-width: 900px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }
  .thm-footer-brand {
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: 1rem;
    letter-spacing: 0.25em;
    color: rgba(255,255,255,0.9);
    text-transform: uppercase;
  }
  .thm-footer-brand span {
    color: #F21F0C;
  }
  .thm-footer-divider {
    width: 100%;
    max-width: 480px;
    height: 1px;
    background: linear-gradient(to right, transparent, rgba(242,31,12,0.3), transparent);
  }
  .thm-footer-contacts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem 2rem;
  }
  .thm-footer-contact-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: rgba(255,255,255,0.6);
    letter-spacing: 0.04em;
    transition: color 0.2s;
    text-decoration: none;
    background: none;
    border: none;
    cursor: pointer;
    font-family: inherit;
    padding: 0;
  }
  .thm-footer-contact-item:hover {
    color: rgba(255,255,255,0.95);
  }
  .thm-footer-contact-item svg {
    color: #F21F0C;
    flex-shrink: 0;
  }
  .thm-footer-careers-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1.25rem;
    border: 1px solid rgba(242,31,12,0.45);
    border-radius: 999px;
    font-family: 'Orbitron', monospace;
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(242,31,12,0.9);
    background: rgba(242,31,12,0.06);
    cursor: pointer;
    transition: background 0.25s, border-color 0.25s, color 0.25s, box-shadow 0.25s;
    text-decoration: none;
  }
  .thm-footer-careers-btn:hover {
    background: rgba(242,31,12,0.14);
    border-color: rgba(242,31,12,0.8);
    color: #fff;
    box-shadow: 0 0 16px rgba(242,31,12,0.2);
  }
  .thm-footer-copy {
    font-size: 0.72rem;
    color: rgba(255,255,255,0.3);
    letter-spacing: 0.08em;
    text-align: center;
  }
  /* Pulsing "we're hiring" dot */
  @keyframes thm-footer-dot {
    0%, 100% { opacity: 1; }
    50%      { opacity: 0.3; }
  }
  .thm-footer-hiring-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #22c55e;
    animation: thm-footer-dot 2s ease-in-out infinite;
    flex-shrink: 0;
  }
`;

const Footer: React.FC<FooterProps> = ({ onPageChange }) => {
  if (typeof document !== 'undefined' && !document.getElementById('thm-footer-styles')) {
    const tag = document.createElement('style');
    tag.id = 'thm-footer-styles';
    tag.textContent = FOOTER_STYLES;
    document.head.appendChild(tag);
  }

  const goCareers = () => {
    onPageChange?.('careers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="thm-footer">
      <div className="thm-footer-inner">

        {/* Brand wordmark */}
        <div className="thm-footer-brand">
          THE <span>HIGHER</span> MOTION
        </div>

        <div className="thm-footer-divider" />

        {/* Contact info */}
        <div className="thm-footer-contacts">
          <a href="mailto:contact@thehighermotion.com" className="thm-footer-contact-item">
            <Mail size={13} />
            contact@thehighermotion.com
          </a>
          <a href="tel:+917864910640" className="thm-footer-contact-item">
            <Phone size={13} />
            +91 78649 10640
          </a>
          <span className="thm-footer-contact-item">
            <MapPin size={13} />
            Siliguri, West Bengal, India – 734013
          </span>
        </div>

        <div className="thm-footer-divider" />

        {/* Careers CTA */}
        <button className="thm-footer-careers-btn" onClick={goCareers} data-cursor-hover="true">
          <div className="thm-footer-hiring-dot" />
          <Briefcase size={11} />
          We're Hiring — Join the Crew
        </button>

        {/* Copyright & Discreet Admin / Employee Portal */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-center">
          <p className="thm-footer-copy">
            © 2026 Higher Motion. All rights reserved.
          </p>
          <span className="hidden sm:inline text-white/20">•</span>
          <button
            onClick={() => {
              onPageChange?.('employee' as any);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[11px] font-mono text-white/40 hover:text-white flex items-center gap-1.5 transition-colors"
            title="Employee Workspace & Assets"
          >
            <User size={10} />
            <span>CREW PORTAL</span>
          </button>
          <span className="hidden sm:inline text-white/20">•</span>
          <button
            onClick={() => {
              onPageChange?.('admin' as any);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[11px] font-mono text-white/30 hover:text-red-400 flex items-center gap-1.5 transition-colors"
            title="Studio CMS Control Panel"
          >
            <Lock size={10} />
            <span>STUDIO CMS</span>
          </button>
        </div>

      </div>
    </footer>
  );
};

export default Footer;