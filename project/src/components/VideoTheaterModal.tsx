import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, Eye, Film, Sparkles, Youtube } from 'lucide-react';

export interface TheaterVideoData {
  youtubeId: string;
  title: string;
  client?: string;
  views?: string;
  category?: string;
}

interface VideoTheaterModalProps {
  video: TheaterVideoData | null;
  onClose: () => void;
}

export const VideoTheaterModal: React.FC<VideoTheaterModalProps> = ({ video, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (video) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [video, onClose]);

  if (!video) return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-fade-in">
      {/* Background click overlay */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-5xl bg-neutral-950 border border-red-500/40 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(242,31,12,0.3)] z-10 flex flex-col">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-black/80 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
            <span className="font-mono text-xs text-red-400 font-bold tracking-widest uppercase">
              THM CINEMA THEATER
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center transition-colors"
            title="Close (Esc)"
          >
            <X size={16} />
          </button>
        </div>

        {/* Video Player Container (16:9 Aspect) */}
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>

        {/* Modal Bottom Metadata */}
        <div className="p-5 sm:p-6 bg-neutral-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-1.5">
              {video.category && (
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-500/30">
                  {video.category}
                </span>
              )}
              {video.client && (
                <span className="text-xs text-white/50 font-medium">{video.client}</span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">{video.title}</h3>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`https://youtu.be/${video.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold tracking-wider transition-colors shadow-lg"
            >
              <Youtube size={15} />
              <span>WATCH ON YOUTUBE</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VideoTheaterModal;
