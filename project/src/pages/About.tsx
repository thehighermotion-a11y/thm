import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { Award, Calendar, Target, Film, Shield } from 'lucide-react';

// ─── Animated counter ────────────────────────────────────────────────────────
interface AnimatedStatProps { to: number; suffix?: string; label: string; }
const AnimatedStat: React.FC<AnimatedStatProps> = ({ to, suffix = '+', label }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!isInView) return;
    const c = animate(0, to, {
      duration: 2,
      ease: 'easeOut',
      onUpdate: v => setVal(Math.floor(v)),
    });
    return () => c.stop();
  }, [isInView, to]);
  return (
    <div ref={ref} className="text-center">
      <div className="futuristic-heading text-2xl sm:text-3xl gradient-text mb-1">
        {val}{suffix}
      </div>
      <div className="text-xs text-white/60 uppercase tracking-wider">{label}</div>
    </div>
  );
};

// ─── Props ───────────────────────────────────────────────────────────────────
interface AboutProps {
  onPageChange?: (page: 'home' | 'works' | 'services' | 'about' | 'contact') => void;
}

const sV = {
  hidden:  { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] as const } },
};
const cV = {
  hidden:  { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.4, delay: i * 0.07, ease: [0.23, 1, 0.32, 1] as const },
  }),
};

const About: React.FC<AboutProps> = ({ onPageChange }) => {
  const go = (page: 'home' | 'works' | 'services' | 'about' | 'contact') => {
    onPageChange?.(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-32 pb-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center mb-20 sm:mb-28 md:mb-36"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          variants={sV}
        >
          <div>
            <h1 className="futuristic-heading text-4xl sm:text-5xl md:text-7xl gradient-text mb-6 sm:mb-8 leading-tight shining-text">
              REAL STORIES.<br />
              <span className="text-white">REAL</span><br />
              IMPACT.
            </h1>

            {/* Primary copy — elegant, documentary-focused */}
            <p className="text-base sm:text-lg md:text-xl text-white/85 mb-4 leading-relaxed">
              For over a decade, we've been shaping raw footage into compelling visual narratives.
              We specialize in crime-focused visual storytelling — from police bodycam footage to
              long-form true crime documentaries — creating cinematic, fact-driven content that
              commands attention and builds trust.
            </p>
            <p className="text-sm sm:text-base text-white/60 mb-8 leading-relaxed">
              We believe real stories deserve thoughtful treatment. Through strong storytelling
              structure, cinematic post-production, and ethical editing, every story remains
              clear, impactful, and credible.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <button
                className="neon-button"
                data-cursor-hover="true"
                onClick={() => go('works')}
              >
                VIEW OUR WORK
              </button>
              <button
                className="neon-button bg-transparent border-white/30 text-white/70 hover:border-red-500 hover:text-white"
                data-cursor-hover="true"
                onClick={() => go('contact')}
              >
                GET IN TOUCH
              </button>
            </div>
          </div>

          {/* Image + floating stat cards */}
          <div className="relative mt-8 lg:mt-0" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src="https://images.pexels.com/photos/3945313/pexels-photo-3945313.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="THM post-production studio"
                className="w-full h-64 sm:h-80 md:h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute inset-0 border-2 border-red-500/20 hover:border-red-500/40 transition-colors duration-500 rounded-2xl" />
            </div>
            {/* Stat cards: positioned within padded parent so overflow is never cut */}
            <div className="absolute top-0 left-0 glass-card p-4 sm:p-5 min-w-[88px] sm:min-w-[108px] text-center">
              <AnimatedStat to={10} label="Years" />
            </div>
            <div className="absolute bottom-0 right-0 glass-card p-4 sm:p-5 min-w-[88px] sm:min-w-[108px] text-center">
              <AnimatedStat to={500} label="Projects" />
            </div>
          </div>
        </motion.div>

        {/* ── Purpose & Commitment ──────────────────────────────────────── */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 mb-20 sm:mb-28 md:mb-36"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          variants={sV}
        >
          <motion.div
            className="glass-card p-6 sm:p-8 md:p-10 group"
            variants={sV}
            data-cursor-hover="true"
          >
            <div className="flex items-center mb-6">
              <Film size={28} className="text-red-500 mr-4 flex-shrink-0" />
              <h2 className="futuristic-heading text-lg sm:text-xl md:text-2xl">OUR PURPOSE</h2>
            </div>
            <p className="text-white/80 leading-relaxed text-sm sm:text-base md:text-lg">
              To turn real-world footage into meaningful documentary narratives that inform,
              engage, and resonate. We transform raw footage into compelling visual stories —
              from police bodycam and CCTV footage to long-form true crime documentaries —
              through strong storytelling structure, cinematic post-production, and ethical
              editing that keeps every story clear, impactful, and credible.
            </p>
          </motion.div>

          <motion.div
            className="glass-card p-6 sm:p-8 md:p-10 group"
            variants={sV}
            data-cursor-hover="true"
          >
            <div className="flex items-center mb-6">
              <Shield size={28} className="text-red-500 mr-4 flex-shrink-0" />
              <h2 className="futuristic-heading text-lg sm:text-xl md:text-2xl">OUR COMMITMENT</h2>
            </div>
            <p className="text-white/80 leading-relaxed text-sm sm:text-base md:text-lg">
              To become a leading creative force in documentary storytelling — setting benchmarks
              for quality, responsibility, and audience engagement. We aim to support creators,
              studios, and platforms in telling real stories with depth, integrity, and
              lasting impact.
            </p>
          </motion.div>
        </motion.div>

        {/* ── Team — commented out until real team photos are available ──
        <div className="mb-20 sm:mb-28 md:mb-36">
          <motion.div
            className="text-center mb-12 sm:mb-16"
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            variants={sV}
          >
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-6 shining-text">
              THE VISIONARIES
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-3xl mx-auto">
              The creative minds behind every frame — dedicated to excellence in factual visual storytelling
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { name: 'ALEX RIVERA',  role: 'Creative Director', specialty: 'Color Grading & VFX',           image: '...', experience: '12+ Years' },
              { name: 'MAYA CHEN',    role: 'Senior Editor',     specialty: 'Documentary & True Crime',       image: '...', experience: '8+ Years'  },
              { name: 'JORDAN BLAKE', role: 'VFX Supervisor',    specialty: 'Motion Graphics & Compositing', image: '...', experience: '10+ Years' },
            ].map((m, i) => (
              <motion.div key={m.name} className="glass-card overflow-hidden group cursor-pointer"
                variants={cV} initial="hidden" whileInView="visible"
                viewport={{ once: true, amount: 0.08 }} custom={i} data-cursor-hover="true"
              >
                <div className="relative overflow-hidden">
                  <img src={m.image} alt={m.name} className="w-full h-48 sm:h-56 md:h-64 object-cover" />
                </div>
                <div className="p-4 sm:p-6">
                  <h3 className="futuristic-heading text-base sm:text-lg mb-1.5">{m.name}</h3>
                  <div className="text-red-500 font-medium text-xs uppercase tracking-widest mb-2">{m.role}</div>
                  <p className="text-white/60 text-xs sm:text-sm">{m.specialty}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        ── end team section ── */}

        {/* ── Values ────────────────────────────────────────────────────── */}
        <div className="mb-20 sm:mb-28 md:mb-36">
          <motion.div
            className="text-center mb-12 sm:mb-16"
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            variants={sV}
          >
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-6 shining-text">
              OUR VALUES
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {[
              { Icon: Award,    title: 'EXCELLENCE',  description: 'Every frame crafted with meticulous attention to factual integrity' },
              { Icon: Shield,   title: 'INTEGRITY',   description: 'Ethical editing that respects subjects, evidence, and the truth' },
              { Icon: Calendar, title: 'INNOVATION',  description: 'Cinematic techniques that serve clarity and factual storytelling' },
              { Icon: Target,   title: 'IMPACT',      description: 'Stories told to inform, engage, and create lasting audience trust' },
            ].map(({ Icon, title, description }, i) => (
              <motion.div
                key={title}
                className="text-center group cursor-pointer"
                variants={cV} initial="hidden" whileInView="visible"
                viewport={{ once: true, amount: 0.08 }}
                custom={i}
                data-cursor-hover="true"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 border-2 border-red-500 rounded-lg mb-4 sm:mb-6 group-hover:border-white transition-all duration-300">
                  <Icon
                    size={28}
                    className="text-red-500 group-hover:scale-110 transition-all duration-300"
                  />
                </div>
                <h3 className="futuristic-heading text-sm sm:text-base mb-3 group-hover:text-white transition-colors duration-300">
                  {title}
                </h3>
                <p className="text-white/60 text-xs sm:text-sm leading-relaxed">{description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── CTA ───────────────────────────────────────────────────────── */}
        <motion.div
          className="text-center"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          variants={sV}
        >
          <div className="glass-card p-8 sm:p-12 max-w-4xl mx-auto">
            <h3 className="futuristic-heading text-2xl sm:text-3xl md:text-4xl gradient-text mb-6 shining-text">
              LET'S TELL YOUR STORY
            </h3>
            <p className="text-base sm:text-lg text-white/80 mb-8 max-w-2xl mx-auto leading-relaxed">
              Ready to turn your raw footage into a powerful documentary narrative?
              We bring the structure, the craft, and the commitment to get it right.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center">
              <button
                className="neon-button"
                data-cursor-hover="true"
                onClick={() => go('contact')}
              >
                START A PROJECT
              </button>
              <button
                className="neon-button bg-transparent border-white/30 text-white/70 hover:border-red-500 hover:text-white"
                data-cursor-hover="true"
                onClick={() => go('works')}
              >
                SEE OUR WORK
              </button>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default About;