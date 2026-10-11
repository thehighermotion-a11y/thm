import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Maximize2, Play, Film, Radio, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ReelScene } from '../types/siteData';

export type { ReelScene };
export { DEFAULT_HERO_SCENES as SHOWREEL_SCENES } from '../data/defaultData';

interface HeroVideoBackgroundProps {
  onOpenTheater?: (scene: ReelScene) => void;
}

export const HeroVideoBackground: React.FC<HeroVideoBackgroundProps> = ({ onOpenTheater }) => {
  const { data } = useSiteData();
  const scenes = data.heroScenes;
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [timecode, setTimecode] = useState('01:00:00:00');
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  
  // Safe bounds check
  const activeScene = scenes[Math.min(activeSceneIndex, Math.max(0, scenes.length - 1))] || {
    id: 'fallback',
    youtubeId: 'c7XraxlwJ0k',
    title: 'The Higher Motion Showreel',
    client: 'The Higher Motion',
    views: '2.5M Views',
    category: 'Showreel',
    startSec: 15,
  };

  // Running SMPTE Timecode simulation (24 FPS)
  useEffect(() => {
    let frame = 0;
    const interval = setInterval(() => {
      frame++;
      const totalFrames = frame % (24 * 60 * 60);
      const ff = String(totalFrames % 24).padStart(2, '0');
      const ss = String(Math.floor((totalFrames / 24) % 60)).padStart(2, '0');
      const mm = String(Math.floor((totalFrames / (24 * 60)) % 60)).padStart(2, '0');
      const hh = String(Math.floor(1 + (totalFrames / (24 * 3600)))).padStart(2, '0');
      setTimecode(`${hh}:${mm}:${ss}:${ff}`);
    }, 1000 / 24);
    return () => clearInterval(interval);
  }, []);

  const handleSceneChange = (index: number) => {
    if (index === activeSceneIndex) return;
    setIsIframeLoaded(false);
    setActiveSceneIndex(index);
  };

  const iframeSrc = `https://www.youtube-nocookie.com/embed/${activeScene.youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${activeScene.youtubeId}&playsinline=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1&modestbranding=1&start=${activeScene.startSec || 10}&enablejsapi=1`;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-auto select-none bg-black">
      {/* ── High-Res Poster Fallback (instant render while stream establishes) ── */}
      <img
        src={`https://img.youtube.com/vi/${activeScene.youtubeId}/maxresdefault.jpg`}
        alt={activeScene.title}
        className={`absolute inset-0 w-full h-full object-cover filter brightness-[0.55] contrast-[1.15] transition-opacity duration-1000 ${
          isIframeLoaded ? 'opacity-40' : 'opacity-80'
        }`}
      />

      {/* ── Background Video Stream Layer (overscaled to eliminate player borders) ── */}
      <div className="absolute -inset-[15%] w-[130%] h-[130%] pointer-events-none overflow-hidden">
        <iframe
          key={activeScene.id}
          src={iframeSrc}
          title={activeScene.title}
          allow="autoplay; encrypted-media"
          onLoad={() => setIsIframeLoaded(true)}
          className={`w-full h-full border-0 pointer-events-none transition-opacity duration-1000 ${
            isIframeLoaded ? 'opacity-55' : 'opacity-0'
          }`}
          style={{
            transform: 'scale(1.15)',
            filter: 'contrast(1.18) saturate(1.12) brightness(0.68)',
          }}
        />
      </div>

      {/* ── Cinematic Grain & Scanline Overlay ── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* ── Calibrated Optical Scrims (keeps typography razor sharp) ── */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/80 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.75) 75%, #000000 100%)',
        }}
      />

      {/* ── Red Studio Ambient Flare ── */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-red-600/15 rounded-full blur-[130px] pointer-events-none" />

      {/* ── Top Cinematic Anamorphic Letterbox Scope Bar with Production HUD ── */}
      <div className="absolute top-0 left-0 right-0 h-10 sm:h-12 bg-black/80 border-b border-red-500/20 backdrop-blur-md z-20 flex items-center justify-between px-4 sm:px-8 text-[10px] sm:text-xs font-mono tracking-widest text-white/70">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-red-500 font-bold">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
            REC
          </span>
          <span className="hidden sm:inline-block text-white/40">|</span>
          <span className="hidden sm:inline-block text-white/90">4K DCI • 23.98 FPS</span>
          <span className="hidden md:inline-block text-white/40">|</span>
          <span className="hidden md:inline-block text-red-400 font-semibold">PRORES 422 HQ</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-red-500 font-bold font-mono tracking-wider bg-red-950/40 px-2 py-0.5 rounded border border-red-500/30">
            <Film size={12} className="text-red-500" />
            <span>TC {timecode}</span>
          </div>
        </div>
      </div>

      {/* ── Bottom HUD Bar: Active Scene Switcher & Theater Mode Button ── */}
      <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 z-20 px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 pointer-events-auto">
        {/* Reel Selector Pill Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-black/75 backdrop-blur-md p-1.5 rounded-full border border-white/10 shadow-2xl">
          <div className="hidden lg:flex items-center gap-1.5 px-3 text-[10px] uppercase font-mono tracking-wider text-white/50 border-r border-white/10">
            <Radio size={12} className="text-red-500 animate-pulse" />
            <span>Active Reel:</span>
          </div>

          {scenes.map((scene, idx) => (
            <button
              key={scene.id}
              onClick={() => handleSceneChange(idx)}
              className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider transition-all duration-300 flex items-center gap-1.5 ${
                activeSceneIndex === idx
                  ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(242,31,12,0.6)]'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>0{idx + 1}</span>
              <span className="hidden md:inline truncate max-w-[120px]">{scene.client}</span>
            </button>
          ))}
        </div>

        {/* Theater / Fullscreen Trigger */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-[11px] font-bold text-white tracking-wide">{activeScene.title}</span>
            <span className="text-[10px] font-mono text-red-400">{activeScene.views} • {activeScene.category}</span>
          </div>

          <button
            onClick={() => onOpenTheater?.(activeScene)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/40 hover:border-red-500 text-xs font-semibold tracking-wider transition-all duration-300 group shadow-lg"
            title="Watch in Theater Mode with Sound"
          >
            <Maximize2 size={13} className="group-hover:scale-110 transition-transform" />
            <span>EXPAND THEATER</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroVideoBackground;
