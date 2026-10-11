import React, { useState, useRef, useCallback } from 'react';
import { Sliders, Sparkles, Layers, Volume2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ComparisonPreset } from '../types/siteData';
import { DEFAULT_BEFORE_AFTER_PRESETS as PRESETS } from '../data/defaultData';

export const BeforeAfterSlider: React.FC = () => {
  const { data } = useSiteData();
  const presets = data.beforeAfterPresets;
  const [activePresetIndex, setActivePresetIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50); // percentage (0 - 100)
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const preset = presets[Math.min(activePresetIndex, Math.max(0, presets.length - 1))] || PRESETS[0];

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pct);
  }, []);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) handleMove(e.touches[0].clientX);
  };

  return (
    <section className="py-24 sm:py-32 px-4 sm:px-6 relative bg-gradient-to-b from-black via-neutral-950 to-black overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-red-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-400 text-xs font-mono uppercase tracking-widest mb-4">
            <Sliders size={12} className="text-red-400" />
            <span>The Power of Post-Production</span>
          </div>
          <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-6xl gradient-text mb-4 shining-text">
            RAW VS. MASTERED
          </h2>
          <p className="text-sm sm:text-base text-white/70 max-w-2xl mx-auto font-light">
            Drag the slider to see how raw, chaotic footage transforms into high-retention documentary storytelling.
          </p>

          {/* Preset Switcher Pills */}
          <div className="flex justify-center gap-2 sm:gap-3 mt-6">
            {presets.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePresetIndex(idx);
                  setSliderPos(50);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider transition-all duration-300 border ${
                  activePresetIndex === idx
                    ? 'bg-red-600 text-white border-red-500 shadow-[0_0_15px_rgba(242,31,12,0.5)]'
                    : 'bg-white/5 text-white/60 border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* ── Interactive Split Canvas Container ── */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchMove={handleTouchMove}
          className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl select-none cursor-ew-resize group bg-neutral-900"
        >
          {/* 1. MASTERED (Full Width Base Layer - Right Side) */}
          <div className="absolute inset-0 w-full h-full">
            <img
              src={`https://img.youtube.com/vi/${preset.youtubeId}/maxresdefault.jpg`}
              alt="Mastered Cut"
              className="w-full h-full object-cover filter brightness-[1.05] contrast-[1.2] saturate-[1.25]"
            />
            {/* Mastered Grade Visual Enhancements (Cinema Scope Bars & Graded Glow) */}
            <div className="absolute inset-0 bg-gradient-to-t from-red-950/20 via-transparent to-black/30 pointer-events-none" />

            {/* Top Right Label */}
            <div className="absolute top-4 right-4 bg-red-600/90 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold font-mono tracking-wider px-3 py-1.5 rounded shadow-lg border border-red-400 flex items-center gap-1.5">
              <Sparkles size={12} />
              <span>{preset.masterLabel}</span>
            </div>

            {/* Mastered Grade Details */}
            <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md text-white/80 text-[10px] sm:text-xs font-mono px-3 py-1.5 rounded border border-white/15">
              <span>LUT: THM_CYBER_NOIR | AUDIO: 5.1 MASTERED</span>
            </div>
          </div>

          {/* 2. RAW UNGRADED (Clipped Left Layer) */}
          <div
            className="absolute inset-0 w-full h-full overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={`https://img.youtube.com/vi/${preset.youtubeId}/maxresdefault.jpg`}
              alt="Raw Footage"
              className="w-full h-full object-cover filter brightness-[0.8] contrast-[0.85] saturate-[0.5] sepia-[0.25]"
            />
            {/* Raw Noise Texture Simulation */}
            <div
              className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay"
              style={{
                backgroundImage:
                  'repeating-radial-gradient(circle, #fff 0px, transparent 2px, #000 4px)',
                backgroundSize: '4px 4px',
              }}
            />

            {/* Top Left Label */}
            <div className="absolute top-4 left-4 bg-neutral-900/90 backdrop-blur-md text-neutral-300 text-[10px] sm:text-xs font-bold font-mono tracking-wider px-3 py-1.5 rounded shadow-lg border border-white/20">
              <span>{preset.rawLabel}</span>
            </div>

            {/* Raw Camera Timestamp Simulation */}
            <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-md text-white/60 text-[10px] sm:text-xs font-mono px-3 py-1.5 rounded border border-white/10">
              <span>UNPROCESSED 1080p | 32kbps COMPRESSED</span>
            </div>
          </div>

          {/* 3. Divider Line & Drag Handle */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-red-500 shadow-[0_0_15px_#F21F0C] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-red-600 border-2 border-white text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
              <Sliders size={16} className="rotate-90" />
            </div>
          </div>
        </div>

        {/* ── Key Transformation Deliverables Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {preset.improvements.map((item, idx) => (
            <div
              key={idx}
              className="bg-neutral-900/50 border border-white/10 rounded-xl p-4 flex items-start gap-3 backdrop-blur-sm"
            >
              <CheckCircle2 size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
              <span className="text-xs sm:text-sm text-white/80 leading-snug">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BeforeAfterSlider;
