import React, { useEffect, useRef, useState } from 'react';

const CursorGlow: React.FC = () => {
  const dotRef   = useRef<HTMLDivElement>(null);
  const ringRef  = useRef<HTMLDivElement>(null);
  const pos      = useRef({ x: -100, y: -100 });
  const ring     = useRef({ x: -100, y: -100 });
  const rafId    = useRef<number>(0);
  const hovering = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);
    };
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    // Detect hoverable elements
    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      hovering.current = !!(
        el.closest('button, a, [data-cursor-hover]') ||
        el.tagName === 'BUTTON' ||
        el.tagName === 'A'
      );
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mouseover', onOver);

    // Smooth ring follow with lerp
    const animate = () => {
      const speed = hovering.current ? 0.18 : 0.12;
      ring.current.x += (pos.current.x - ring.current.x) * speed;
      ring.current.y += (pos.current.y - ring.current.y) * speed;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
      }
      if (ringRef.current) {
        const scale = hovering.current ? 1.7 : 1;
        ringRef.current.style.transform = `translate(${ring.current.x}px, ${ring.current.y}px) scale(${scale})`;
      }

      rafId.current = requestAnimationFrame(animate);
    };
    rafId.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId.current);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mouseover', onOver);
    };
  }, []);

  return (
    <>
      {/* Inner dot — snaps instantly to cursor */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#F21F0C',
          pointerEvents: 'none',
          zIndex: 9999,
          marginLeft: -3,
          marginTop: -3,
          willChange: 'transform',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.3s',
          boxShadow: '0 0 8px rgba(242,31,12,0.8)',
        }}
      />

      {/* Outer ring — lags behind for smooth feel */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 28,
          height: 28,
          borderRadius: '50%',
          border: '1px solid rgba(242,31,12,0.6)',
          pointerEvents: 'none',
          zIndex: 9998,
          marginLeft: -14,
          marginTop: -14,
          willChange: 'transform',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.3s, border-color 0.2s',
          boxShadow: '0 0 12px rgba(242,31,12,0.15), inset 0 0 8px rgba(242,31,12,0.05)',
        }}
      />
    </>
  );
};

export default CursorGlow;