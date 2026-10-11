import React from 'react';
import { Play, Eye, Clock, Youtube, Sparkles } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { MarqueeItem } from '../types/siteData';

export type { MarqueeItem };
export { DEFAULT_ROW_ONE as ROW_ONE, DEFAULT_ROW_TWO as ROW_TWO } from '../data/defaultData';

interface VideoMarqueeProps {
  onSelectVideo?: (youtubeId: string, title: string) => void;
}

export const VideoMarquee: React.FC<VideoMarqueeProps> = ({ onSelectVideo }) => {
  const { data } = useSiteData();
  const rowOne = data.marqueeRowOne;
  const rowTwo = data.marqueeRowTwo;

  return (
    <section className="py-20 sm:py-28 relative overflow-hidden bg-black/90 border-y border-white/5">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-red-900/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 mb-12 sm:mb-16 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 border border-red-500/30 text-red-400 text-xs font-mono uppercase tracking-widest mb-4">
          <Sparkles size={12} className="text-red-400" />
          <span>Proven Retention Track Record</span>
        </div>
        <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-4 shining-text">
          THE WALL OF MOTION
        </h2>
        <p className="text-sm sm:text-base text-white/60 max-w-2xl mx-auto font-light">
          Over 500+ episodes engineered for elite retention, pacing, and visual storytelling across 15M+ combined subscribers.
        </p>
      </div>

      {/* ── Marquee Track 1 (Drifts Left) ── */}
      <div className="relative w-full overflow-hidden mb-6 group/track">
        {/* Edge Fade Gradients */}
        <div className="absolute left-0 inset-y-0 w-24 sm:w-44 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 inset-y-0 w-24 sm:w-44 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

        <div className="flex gap-5 w-max animate-marquee-left group-hover/track:[animation-play-state:paused]">
          {[...rowOne, ...rowOne, ...rowOne].map((item, idx) => (
            <MarqueeCard key={`${item.id}-${idx}`} item={item} onSelect={onSelectVideo} />
          ))}
        </div>
      </div>

      {/* ── Marquee Track 2 (Drifts Right) ── */}
      <div className="relative w-full overflow-hidden group/track">
        {/* Edge Fade Gradients */}
        <div className="absolute left-0 inset-y-0 w-24 sm:w-44 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 inset-y-0 w-24 sm:w-44 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

        <div className="flex gap-5 w-max animate-marquee-right group-hover/track:[animation-play-state:paused]">
          {[...rowTwo, ...rowTwo, ...rowTwo].map((item, idx) => (
            <MarqueeCard key={`${item.id}-${idx}`} item={item} onSelect={onSelectVideo} />
          ))}
        </div>
      </div>
    </section>
  );
};

const MarqueeCard: React.FC<{
  item: MarqueeItem;
  onSelect?: (youtubeId: string, title: string) => void;
}> = ({ item, onSelect }) => {
  return (
    <div
      onClick={() => onSelect?.(item.youtubeId, item.title)}
      className="w-72 sm:w-80 flex-shrink-0 bg-neutral-900/60 hover:bg-neutral-900 border border-white/10 hover:border-red-500/60 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(242,31,12,0.25)] group relative"
    >
      {/* Thumbnail Aspect Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-neutral-950">
        <img
          src={`https://img.youtube.com/vi/${item.youtubeId}/mqdefault.jpg`}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100"
          loading="lazy"
        />

        {/* Overlay Dark Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

        {/* Play Icon Trigger */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
            <Play size={20} className="fill-current ml-0.5" />
          </div>
        </div>

        {/* Duration badge */}
        <div className="absolute bottom-2.5 right-2.5 bg-black/85 backdrop-blur-sm text-white/90 text-[10px] font-mono font-medium px-2 py-0.5 rounded flex items-center gap-1 border border-white/10">
          <Clock size={10} />
          <span>{item.duration}</span>
        </div>

        {/* Category Pill */}
        <div className="absolute top-2.5 left-2.5 bg-red-950/80 backdrop-blur-sm text-red-300 border border-red-500/30 text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
          {item.category}
        </div>
      </div>

      {/* Content Meta */}
      <div className="p-3.5 flex flex-col justify-between">
        <h4 className="text-xs sm:text-sm font-semibold text-white/90 group-hover:text-white line-clamp-1 mb-2 transition-colors">
          {item.title}
        </h4>

        <div className="flex items-center justify-between text-[11px] text-white/50 pt-2 border-t border-white/5 font-mono">
          <span className="truncate max-w-[150px] text-red-400/90 font-medium">{item.channel}</span>
          <span className="flex items-center gap-1 text-white/70">
            <Eye size={12} className="text-red-500" />
            {item.views}
          </span>
        </div>
      </div>
    </div>
  );
};

export default VideoMarquee;
