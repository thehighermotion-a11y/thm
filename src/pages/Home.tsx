import React, { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform, useInView, animate } from 'framer-motion';
import { Play, Film, Award, Zap, Users, Star, ExternalLink, Briefcase } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import HeroVideoBackground from '../components/HeroVideoBackground';
import VideoMarquee from '../components/VideoMarquee';
import VideoTheaterModal, { TheaterVideoData } from '../components/VideoTheaterModal';

interface AnimatedStatProps {
  to: number;
  label: string;
  plus?: boolean;
}
const AnimatedStat: React.FC<AnimatedStatProps> = ({ to, label, plus = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      const controls = animate(0, to, {
        duration: 2,
        ease: "easeOut",
        onUpdate(value) { setDisplayValue(Math.floor(value)); },
      });
      return () => controls.stop();
    }
  }, [isInView, to]);

  return (
    <div ref={ref} className="text-center">
      <div className="futuristic-heading text-2xl sm:text-3xl md:text-4xl gradient-text mb-2">
        {displayValue}{plus && '+'}
      </div>
      <div className="text-white/60 text-xs sm:text-sm uppercase tracking-wider">{label}</div>
    </div>
  );
};

interface HomeProps {
  onPageChange: (page: 'home' | 'works' | 'services' | 'about' | 'contact' | 'careers') => void;
}

const Home: React.FC<HomeProps> = ({ onPageChange }) => {
  const { data } = useSiteData();
  const [isLoaded, setIsLoaded] = useState(false);
  const [theaterVideo, setTheaterVideo] = useState<TheaterVideoData | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const clipPathBottom = useTransform(scrollYProgress, [0, 0.5], ["100%", "0%"]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.6, 0.8], [1, 1, 0]);
  const heroContentScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.95]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const sectionVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.23, 1, 0.32, 1] as any } }
  };
  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: (i: number) => ({
      opacity: 1, y: 0,
      transition: { duration: 0.45, delay: i * 0.08, ease: [0.23, 1, 0.32, 1] as any }
    })
  };

  const testimonials = [
    {
      quote: "Dealing with sensitive emergency response footage requires a specific touch. THM delivers a professional, high-end production feel that respects the gravity of the situation while keeping our audience glued to the screen.",
      author: "The Finest",
      role: "Emergency Response & True Crime",
      channelUrl: "https://www.youtube.com/@TheFinestX",
      avatar: "https://yt3.googleusercontent.com/ytc/AIdro_nshcym1IXWL5FlvZOhcrA2nG85R51G1tJk_AdBhh3ha1o=s160-c-k-c0x00ffffff-no-rj",
      subscribers: "7.42M",
      rating: 5
    },
    {
      quote: "The Higher Motion understands the weight of these moments. They transformed raw bodycam into a narrative that respects the intensity of law enforcement work while doubling our watch time through elite pacing and sound design.",
      author: "Code Blue Cam",
      role: "Police Transparency & Documentation",
      channelUrl: "https://www.youtube.com/@CodeBlueCam",
      avatar: "https://yt3.googleusercontent.com/ytc/AIdro_lB9YgvLo0ma6VlNNSpsv-6dusWxYC1WwISoSFe5sVTNvU=s160-c-k-c0x00ffffff-no-rj",
      subscribers: "3.19M",
      rating: 5
    },
    {
      quote: "In the courtroom, every reaction counts. THM's ability to time cuts and highlight the subtle psychological shifts during a trial has made our case studies more gripping than ever. They turn legal footage into cinematic drama.",
      author: "Courtroom Consequences",
      role: "Legal & Courtroom Documentary",
      channelUrl: "https://www.youtube.com/@CourtroomConsequences",
      avatar: "https://yt3.googleusercontent.com/wbxYtPKlp-QlKHHLipyNKC-_S_Tsqlma6_UhPSQhNP31iWd6xd-2KceeaHlMSKIwNLpyjJrt=s160-c-k-c0x00ffffff-no-rj",
      subscribers: "1.44M",
      rating: 5
    },
    {
      quote: "The 'purest' editing style I've seen in the tech space. Just like clean code, their motion graphics and structure are efficient, modular, and visually satisfying. They simplified complex concepts into something truly beautiful.",
      author: "Coderized",
      role: "Software Engineering & Tech Analysis",
      channelUrl: "https://www.youtube.com/@coderized",
      avatar: "https://yt3.googleusercontent.com/c7-rRsoogYIXhJ5sHmpy7VOBBuDevwA-A2kLtNetBkG0VMT58W1fD-lnvy_8ru3fwEWZVelv=s160-c-k-c0x00ffffff-no-rj",
      subscribers: "187K",
      rating: 5
    },
    {
      quote: "They nailed the energy and comedic timing our stories need. The transitions are snappy, the b-roll is perfectly placed, and they managed to keep our fast-paced storytelling feeling fresh and professional every single time.",
      author: "ok storytime",
      role: "Storytelling & Commentary",
      channelUrl: "https://www.youtube.com/@OKOPShow",
      avatar: "https://yt3.googleusercontent.com/_ePsbhGczynyt_YOJSPht7P6duDUPU0hufa5McARxfEG3m0mbOnizT5E2vhcabyVdWVwKz026lQ=s160-c-k-c0x00ffffff-no-rj",
      subscribers: "184K",
      rating: 5
    },
    {
      quote: "Educational content often fails because it's dry—but THM changed that for us. Their color grading and visual structure turned our documentary-style videos into a Hollywood-level experience that our viewers love.",
      author: "The Bloody Bunny",
      role: "Crime Education & Transparency",
      channelUrl: "https://www.youtube.com/@TheBloodyBunny",
      avatar: "https://yt3.googleusercontent.com/gp5EZOonNgeDXGIOovDTPtF-azjFA1ioxZc5ObMkTt6GHajeGD9f1w34Ra5olj_67-TUShSwVhI=s160-c-k-c0x00ffffff-no-rj",
      subscribers: "93.1K",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* ── Hero ── */}
      <section ref={heroRef} className="h-screen flex items-center justify-center relative section-container overflow-hidden">
        {/* Ambient Production Video Background */}
        <HeroVideoBackground
          onOpenTheater={(scene) =>
            setTheaterVideo({
              youtubeId: scene.youtubeId,
              title: scene.title,
              client: scene.client,
              views: scene.views,
              category: scene.category,
            })
          }
        />

        <motion.div
          className="text-center z-10 px-6 max-w-6xl mx-auto"
          style={{ opacity: heroContentOpacity, scale: heroContentScale }}
        >
          <motion.div
            className="text-red-500 text-sm md:text-base font-medium uppercase tracking-[0.3em] mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.2 }}
          >
            PREMIUM VIDEO PRODUCTION
          </motion.div>

          <motion.h1
            className="futuristic-heading text-4xl sm:text-6xl md:text-8xl lg:text-9xl gradient-text mb-8 leading-none shining-text"
            style={{ clipPath: `inset(0% 0% ${clipPathBottom} 0%)` }}
            initial={{ opacity: 0 }}
            animate={isLoaded ? { opacity: 1 } : {}}
            transition={{ duration: 1 }}
          >
            THE HIGHER
            <br />
            <span className="inline-block">MOTION</span>
          </motion.h1>

          <motion.div
            className="text-lg sm:text-xl md:text-2xl text-white/90 mb-12 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.5 }}
          >
            We're The Exception
          </motion.div>

          <motion.div
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.8 }}
          >
            <button
              className="neon-button flex items-center gap-3 group"
              data-cursor-hover="true"
              onClick={() => {
                const scene = data.heroScenes[0];
                if (scene) {
                  setTheaterVideo({
                    youtubeId: scene.youtubeId,
                    title: scene.title,
                    category: scene.category,
                    client: scene.client,
                  });
                }
              }}
            >
              <Play size={20} className="group-hover:scale-110 transition-transform fill-current" />
              WATCH SHOWREEL
            </button>
            <button
              className="neon-button bg-gradient-to-r from-red-600 to-red-800 border-transparent"
              data-cursor-hover="true"
              onClick={() => onPageChange('contact')}
            >
              BEGIN PROJECT
            </button>
            <button
              className="neon-button bg-transparent border-white/25 text-white/70 hover:border-red-500 hover:text-white flex items-center gap-2.5 group"
              data-cursor-hover="true"
              onClick={() => onPageChange('careers')}
            >
              <Briefcase size={18} className="group-hover:scale-110 transition-transform" />
              JOIN THE CREW
            </button>
          </motion.div>

          <motion.div
            className="grid grid-cols-2 gap-8 mt-16 max-w-xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 1.0 }}
          >
            <AnimatedStat to={data.stats.projectsCount} label="Projects" plus />
            <AnimatedStat to={data.stats.clientsCount} label="Clients" plus />
          </motion.div>
        </motion.div>

        <motion.div className="scroll-indicator" style={{ opacity: heroContentOpacity }} />
      </section>

      {/* ── The Wall of Motion: Dual Track Infinite Video Marquee ── */}
      <VideoMarquee
        onSelectVideo={(youtubeId, title) =>
          setTheaterVideo({
            youtubeId,
            title,
            category: 'Documentary Master Cut',
          })
        }
      />

      {/* ── Services Preview ── */}
      <motion.section
        className="py-16 sm:py-24 md:py-32 px-6 relative section-container"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 sm:mb-16 md:mb-20">
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-6xl gradient-text mb-6 shining-text">
              CINEMATIC SERVICES
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto">
              We Know What You're Looking For...
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {[
              { icon: Film, title: "EDITING", desc: "Cinematic storytelling through precise cuts" },
              { icon: Zap, title: "VFX", desc: "Visual effects that blur reality" },
              { icon: Award, title: "GRADING", desc: "Color correction and artistic enhancement" },
              { icon: Users, title: "MOTION", desc: "Dynamic graphics and animations" }
            ].map((service, index) => (
              <motion.div
                key={service.title}
                className="futuristic-card p-6 sm:p-8 text-center group cursor-pointer"
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                custom={index}
                data-cursor-hover="true"
                onClick={() => onPageChange('services')}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 border-2 border-red-500/30 rounded-lg mb-4 sm:mb-6 group-hover:border-white transition-all duration-300">
                  <service.icon size={window.innerWidth < 640 ? 20 : 28} className="text-red-500 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="futuristic-heading text-base sm:text-lg mb-3 group-hover:text-white transition-all duration-300">
                  {service.title}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">{service.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Feature Highlights ── */}
      <motion.section
        className="py-16 sm:py-24 md:py-32 px-6 relative section-container"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 sm:mb-16 md:mb-20">
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-6xl gradient-text mb-6 shining-text">
              WHY CHOOSE US
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            {[
              {
                title: "CINEMATIC EXCELLENCE",
                description: "Award-winning post-production that elevates every frame to cinematic perfection",
                metric: "500+ PROJECTS",
                highlight: "INDUSTRY LEADING"
              },
              {
                title: "CREATIVE MASTERY",
                description: "Artistic vision combined with technical expertise for stunning visual narratives",
                metric: "1M+ FRAMES",
                highlight: "PIXEL PERFECT"
              },
              {
                title: "PREMIUM DELIVERY",
                description: "Fast turnaround times without compromising on quality or creative vision",
                metric: "10+ YEARS",
                highlight: "PROVEN EXPERTISE"
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                className="futuristic-card p-8 sm:p-10 group cursor-pointer relative overflow-hidden flex flex-col"
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                custom={index}
                data-cursor-hover="true"
              >
                {/* Badge — absolute top-right, fixed size so it never wraps into content */}
                <div className="absolute top-5 right-5">
                  <span className="block px-2.5 py-1 bg-red-500/15 border border-red-500/40 rounded-full text-[10px] font-semibold text-red-400 uppercase tracking-wide text-center leading-tight">
                    {feature.highlight}
                  </span>
                </div>

                {/* Metric — padded right so it never touches the badge */}
                <div className="text-red-500 futuristic-heading text-sm sm:text-lg mb-6 tracking-wider pr-28">
                  {feature.metric}
                </div>

                <h3 className="futuristic-heading text-xl sm:text-2xl mb-4 group-hover:text-white transition-all duration-300">
                  {feature.title}
                </h3>
                <p className="text-white/80 leading-relaxed text-sm sm:text-base">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Testimonials ── */}
      <motion.section
        className="py-16 sm:py-24 md:py-32 px-6 relative section-container"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={sectionVariants}
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-4 shining-text">
              CLIENT TESTIMONIALS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.author}
                className="futuristic-card testimonial-card p-5 sm:p-6 group cursor-pointer relative flex flex-col justify-between"
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                custom={index}
                data-cursor-hover="true"
                onClick={() => window.open(t.channelUrl, '_blank', 'noopener,noreferrer')}
              >
                {/* Avatar top-right */}
                <div className="absolute top-5 right-5 flex flex-col items-end gap-1.5">
                  <div className="relative">
                    <img
                      src={t.avatar}
                      alt={t.author}
                      className="w-9 h-9 rounded-full object-cover border-2 border-red-500/50 group-hover:border-white transition-all duration-300"
                    />
                    <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <ExternalLink size={11} className="text-white" />
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-red-500 font-bold">{t.subscribers}</div>
                </div>

                <div>
                  {/* Stars */}
                  <div className="flex mb-3.5">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={13} className="text-red-500 fill-current" />
                    ))}
                  </div>

                  {/* Quote */}
                  <blockquote className="text-white/85 text-xs sm:text-sm leading-relaxed mb-6 italic pr-12 line-clamp-4">
                    "{t.quote}"
                  </blockquote>
                </div>

                {/* Author & Channel */}
                <div className="pt-3 border-t border-white/5">
                  <div className="futuristic-heading text-red-500 mb-0.5 text-xs sm:text-sm font-bold truncate">
                    {t.author}
                  </div>
                  <div className="text-white/50 text-[11px] truncate">{t.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── CTA ── */}
      <motion.section
        className="py-16 sm:py-24 md:py-32 px-6 relative section-container"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={sectionVariants}
      >
        <div className="max-w-6xl mx-auto">
          <div className="futuristic-card p-8 sm:p-12 md:p-16 text-center relative overflow-hidden">
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-6xl gradient-text mb-8 relative z-10 shining-text">
              Ready to add motion?
            </h2>
            <p className="text-lg sm:text-xl text-white/90 mb-12 max-w-3xl mx-auto leading-relaxed relative z-10">
              Transform your raw footage into a cinematic masterpiece. Let's collaborate to bring your vision to life with cutting-edge techniques and artistic excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center relative z-10">
              <button
                className="neon-button text-base sm:text-lg px-8 sm:px-12 py-4 sm:py-6 group"
                data-cursor-hover="true"
                onClick={() => onPageChange('contact')}
              >
                <span className="group-hover:scale-110 transition-transform inline-block">
                  START YOUR PROJECT
                </span>
              </button>
              <button
                className="neon-button bg-transparent border-white/30 text-white/80 hover:border-white hover:text-white text-base sm:text-lg px-8 sm:px-12 py-4 sm:py-6"
                data-cursor-hover="true"
                onClick={() => onPageChange('works')}
              >
                VIEW OUR WORK
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── Fullscreen High-Def Cinema Theater Modal ── */}
      <VideoTheaterModal video={theaterVideo} onClose={() => setTheaterVideo(null)} />

    </div>
  );
};

export default Home;