import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Film, Layers, Volume2, Palette, Zap, Box } from 'lucide-react';

// ─── Service data ─────────────────────────────────────────────────────────────
const services = [
  {
    Icon: Film,
    title: 'EDITING',
    description:
      'Our editing approach prioritizes narrative clarity, pacing, and audience retention across documentary formats.',
    deliverables: [
      'Narrative-driven long-form and short-form edits',
      'Bodycam and CCTV footage structuring',
      'True crime episode editing',
      'Evidence-based storytelling with clear timelines',
      'Platform-optimized edits (YouTube, OTT, social)',
    ],
  },
  {
    Icon: Layers,
    title: 'MOTION GRAPHICS',
    description:
      'Subtle, cinematic, information-driven graphics that guide viewers without distracting from the story.',
    deliverables: [
      'Timelines and event breakdowns',
      'Maps, callouts, and location indicators',
      'On-screen text, lower thirds, and data visualization',
      'Branding-consistent graphic systems',
    ],
  },
  {
    Icon: Volume2,
    title: 'SFX & SOUND DESIGN',
    description:
      'Immersive sound design that enhances storytelling while respecting real-world context.',
    deliverables: [
      'Cinematic sound design',
      'Environmental and atmospheric layers',
      'Tension-building SFX',
      'Clean dialogue editing and noise reduction',
      'Balanced, platform-ready audio mixes',
    ],
  },
  {
    Icon: Palette,
    title: 'COLOR GRADING',
    description:
      'Cinematic looks balanced with factual credibility, especially for mixed-source and archival footage.',
    deliverables: [
      'Cinematic color grading',
      'Consistent looks across mixed footage sources',
      'Mood-driven tonal adjustments',
      'Exposure and color correction for raw footage',
      'Platform-ready delivery standards',
    ],
  },
  {
    Icon: Zap,
    title: 'VISUAL EFFECTS',
    description:
      'Seamless, invisible enhancements that support realism and continuity.',
    deliverables: [
      'Cleanup and removal of visual distractions',
      'Screen replacements and compositing',
      'Evidence focus enhancements',
      'Subtle environmental and lighting fixes',
      'Invisible VFX for continuity',
    ],
  },
  {
    Icon: Box,
    title: 'ANIMATION (2D & 3D)',
    description:
      'Informative, realistic animations designed for clarity and respect in documentary storytelling.',
    deliverables: [
      '2D explainer animations for case breakdowns',
      '3D reconstructions of locations or events',
      'Crime scene visualizations',
      'Process and timeline animations',
      'Stylized yet factual visual storytelling',
    ],
  },
];

// ─── Process steps ────────────────────────────────────────────────────────────
const processSteps = [
  { step: '01', title: 'CONSULTATION', description: 'Understanding your vision and project requirements' },
  { step: '02', title: 'PLANNING',     description: 'Developing the creative and technical approach' },
  { step: '03', title: 'PRODUCTION',   description: 'Executing the edit with precision and artistry' },
  { step: '04', title: 'DELIVERY',     description: 'Final review and multi-format delivery' },
];

// ─── Variants ─────────────────────────────────────────────────────────────────
const sV = {
  hidden:  { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] as const } },
};
const cV = {
  hidden:  { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.4, delay: i * 0.05, ease: [0.4, 0, 0.2, 1] as const },
  }),
};

// ─── Props ────────────────────────────────────────────────────────────────────
interface ServicesProps {
  onPageChange?: (page: 'home' | 'works' | 'services' | 'about' | 'contact') => void;
}

const Services: React.FC<ServicesProps> = ({ onPageChange }) => {
  const go = (page: 'home' | 'works' | 'services' | 'about' | 'contact') => {
    onPageChange?.(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const processRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: processRef,
    offset: ['start center', 'end center'],
  });
  const pathLength = useTransform(scrollYProgress, v => v);

  return (
    <div className="min-h-screen pt-24 sm:pt-32 pb-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <motion.div
          className="text-center mb-12 sm:mb-16 md:mb-20"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          variants={sV}
        >
          <h1 className="futuristic-heading text-4xl sm:text-5xl md:text-7xl gradient-text mb-6 shining-text">
            SERVICES
          </h1>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Comprehensive post-production services built for documentary, true crime, and factual storytelling
          </p>
        </motion.div>

        {/* ── Services grid ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              className="glass-card p-6 sm:p-8 group cursor-pointer flex flex-col"
              variants={cV}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.05 }}
              custom={i}
              data-cursor-hover="true"
            >
              {/* Icon */}
              <div className="mb-5">
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 border-2 border-red-500 rounded-lg group-hover:border-white transition-all duration-300">
                  <s.Icon
                    size={24}
                    className="text-red-500 group-hover:scale-110 transition-all duration-300"
                  />
                </div>
              </div>

              {/* Title */}
              <h3 className="futuristic-heading text-base sm:text-lg mb-3 group-hover:text-white transition-colors duration-300">
                {s.title}
              </h3>

              {/* Description */}
              <p className="text-white/70 text-sm sm:text-base leading-relaxed mb-5">
                {s.description}
              </p>

              {/* Divider */}
              <div className="w-full h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent mb-5" />

              {/* Deliverables */}
              <div>
                <p className="text-xs uppercase tracking-widest text-red-500/80 mb-3 font-semibold">
                  What we deliver
                </p>
                <ul className="space-y-2">
                  {s.deliverables.map((d, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-white/60">
                      <div className="w-1 h-1 rounded-full bg-white/40 mt-2 flex-shrink-0 group-hover:bg-white transition-colors duration-300" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Process ────────────────────────────────────────────────────── */}
        <div className="mt-20 sm:mt-28 md:mt-36">
          <motion.div
            className="text-center mb-12 sm:mb-16"
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            variants={sV}
          >
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-6 shining-text">
              OUR PROCESS
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto">
              A streamlined workflow that ensures your project receives the attention and quality it deserves
            </p>
          </motion.div>

          <div ref={processRef} className="relative">
            {/* Clean dot-connector row — sits at step number center height, never slashes text */}
            <div className="hidden md:flex absolute top-7 left-0 right-0 items-center justify-center px-[12.5%]" style={{ zIndex: 0 }}>
              {[0,1,2].map(i => (
                <React.Fragment key={i}>
                  <motion.div
                    style={{ flex: 1, height: '1px', background: 'rgba(242,31,12,0.3)', scaleX: pathLength }}
                    className="origin-left"
                  />
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500/40 flex-shrink-0 mx-1" />
                </React.Fragment>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 relative z-10">
              {processSteps.map((phase, i) => (
                <motion.div
                  key={phase.step}
                  className="text-center group"
                  variants={cV}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.08 }}
                  custom={i}
                >
                  <div className="futuristic-heading text-4xl sm:text-5xl gradient-text mb-4 group-hover:scale-110 transition-transform duration-300">
                    {phase.step}
                  </div>
                  <h3 className="futuristic-heading text-sm sm:text-base mb-2 group-hover:text-white transition-colors duration-300">
                    {phase.title}
                  </h3>
                  <p className="text-white/60 text-xs sm:text-sm leading-relaxed">{phase.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CTA ────────────────────────────────────────────────────────── */}
        <motion.div
          className="mt-20 sm:mt-28 md:mt-36 text-center"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          variants={sV}
        >
          <div className="glass-card p-8 sm:p-12 max-w-4xl mx-auto">
            <h3 className="futuristic-heading text-2xl sm:text-3xl md:text-4xl gradient-text mb-6 shining-text">
              READY TO START YOUR PROJECT?
            </h3>
            <p className="text-base sm:text-lg text-white/80 mb-8 max-w-2xl mx-auto leading-relaxed">
              Let's discuss your vision and create something extraordinary together.
              Every great story deserves exceptional post-production.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center">
              <button
                className="neon-button"
                data-cursor-hover="true"
                onClick={() => go('contact')}
              >
                GET QUOTE
              </button>
              <button
                className="neon-button bg-transparent border-white/30 text-white/70 hover:border-red-500 hover:text-white"
                data-cursor-hover="true"
                onClick={() => go('works')}
              >
                VIEW PORTFOLIO
              </button>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Services;