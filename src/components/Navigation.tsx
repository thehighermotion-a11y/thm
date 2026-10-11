import React, { useEffect, useRef, useState } from 'react';
import { Home, Briefcase, Settings, User, Mail } from 'lucide-react';

// ─── Config ───────────────────────────────────────────────────────────────────
const CFG = {
  // ── Desktop (original, untouched) ─────────────────────────────────────────
  SCROLL_THRESHOLD:     0,

  // Desktop pill expand
  EXPAND_DURATION:     '3s',
  EXPAND_EASING:       'cubic-bezier(0.34, 1.56, 0.64, 1)',

  // Desktop link stagger
  SLIDE_MS:             500,
  SLIDE_EASING:        'cubic-bezier(0.23, 1, 0.32, 1)',
  STAGGER_START_MS:     380,
  STAGGER_STEP_MS:      65,

  HOVER_MS:             80,

  // ── Mobile-only settings ──────────────────────────────────────────────────

  // Prevents pill snapping shut the moment iOS momentum bounces back to 0.
  COLLAPSE_DEBOUNCE_MS: 650,

  // Mobile pill mount slide-up (entry animation — slightly slower = more premium)
  MOBILE_ENTRY_MS:      820,
  MOBILE_ENTRY_EASING: 'cubic-bezier(0.16, 1, 0.3, 1)',
  MOBILE_ENTRY_DELAY:   500,

  // Mobile expand — slightly generous for a premium feel
  LOGO_SLIDE_MS:        420,        // logo re-centre on collapse
  LOGO_EASING:         'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  TAB_MS:               340,        // entry animation per tab
  TAB_EASING:          'cubic-bezier(0.16, 1, 0.3, 1)',
  TAB_STAGGER_MS:       50,         // gap between each tab on entry
  TAB_FIRST_DELAY_MS:   90,         // pause after logo moves before tabs appear

  // Mobile collapse — fast & crisp
  // Total close sequence: ~0ms delay + 4×28ms stagger + 160ms out + 260ms logo = ~530ms
  TAB_OUT_MS:           160,        // exit animation per tab (was 260)
  TAB_OUT_STAGGER_MS:   28,         // tighter stagger on exit
  COLLAPSE_WRAPPER_DELAY_MS: 0,     // start collapsing wrapper immediately
};

const D_DELAYS = Array.from({ length: 5 }, (_, i) =>
  `${CFG.STAGGER_START_MS + CFG.STAGGER_STEP_MS * i}ms`
);

// ─── CSS ──────────────────────────────────────────────────────────────────────
const buildStyles = () => `
  @keyframes thm-link-in {
    from { opacity:0; transform:translateY(50%); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes thm-tab-in {
    0%   { opacity:0; transform:translateY(55%); }
    60%  { opacity:1; transform:translateY(-4%); }
    80%  { transform:translateY(2%); }
    100% { opacity:1; transform:translateY(0); }
  }
  @keyframes thm-tab-out {
    0%   { opacity:1; transform:translateY(0); }
    30%  { opacity:0.6; transform:translateY(8%); }
    100% { opacity:0; transform:translateY(60%); }
  }

  .thm-logo {
    flex-shrink:0;
    white-space:nowrap;
    cursor:pointer;
    margin-right:0;
    transition:margin-right ${CFG.EXPAND_DURATION} ${CFG.EXPAND_EASING};
  }
  .thm-nav.thm-expanded .thm-logo { margin-right:2.5rem; }

  .thm-links-wrapper {
    max-width:0;
    overflow:hidden;
    transition:max-width ${CFG.EXPAND_DURATION} ${CFG.EXPAND_EASING};
  }
  .thm-nav.thm-expanded .thm-links-wrapper { max-width:600px; }

  .thm-links-list {
    display:flex; align-items:center;
    list-style:none; margin:0; padding:0; white-space:nowrap;
  }

  .thm-link {
    color:rgba(255,255,255,0.9);
    font-family:'Inter',sans-serif;
    font-weight:600;
    text-transform:uppercase;
    letter-spacing:0.08em;
    cursor:pointer;
    opacity:0;
    transition:background ${CFG.HOVER_MS}ms ease, color ${CFG.HOVER_MS}ms ease;
  }

  .thm-nav.thm-expanded li:nth-child(1) .thm-link { animation:thm-link-in ${CFG.SLIDE_MS}ms ${CFG.SLIDE_EASING} ${D_DELAYS[0]} forwards; }
  .thm-nav.thm-expanded li:nth-child(2) .thm-link { animation:thm-link-in ${CFG.SLIDE_MS}ms ${CFG.SLIDE_EASING} ${D_DELAYS[1]} forwards; }
  .thm-nav.thm-expanded li:nth-child(3) .thm-link { animation:thm-link-in ${CFG.SLIDE_MS}ms ${CFG.SLIDE_EASING} ${D_DELAYS[2]} forwards; }
  .thm-nav.thm-expanded li:nth-child(4) .thm-link { animation:thm-link-in ${CFG.SLIDE_MS}ms ${CFG.SLIDE_EASING} ${D_DELAYS[3]} forwards; }
  .thm-nav.thm-expanded li:nth-child(5) .thm-link { animation:thm-link-in ${CFG.SLIDE_MS}ms ${CFG.SLIDE_EASING} ${D_DELAYS[4]} forwards; }

  .thm-link:hover, .thm-link.thm-active {
    background:rgba(242,31,12,0.15);
    color:rgba(242,31,12,1) !important;
  }

  /* ════ DESKTOP ≥ 768px ════ */
  @media (min-width:768px) {
    .thm-nav {
      position:fixed; top:32px; left:50%;
      transform:translateX(-50%);
      display:flex; align-items:center;
      background:rgba(0,0,0,0.3);
      backdrop-filter:blur(24px);
      border:1px solid rgba(242,31,12,0.2);
      border-radius:30px; padding:10px 24px;
      z-index:1000; pointer-events:auto;
      /* Fade in on mount so it never flashes at wrong position */
      animation: thm-nav-fadein 0.5s ease 0.1s both;
      transition:padding .4s ease, background .4s ease, border-color .4s ease, box-shadow .4s ease;
    }
    @keyframes thm-nav-fadein {
      from { opacity:0; }
      to   { opacity:1; }
    }
    .thm-nav.thm-expanded {
      padding:12px 28px; background:rgba(0,0,0,0.6);
      border-color:#F21F0C; box-shadow:0 8px 32px rgba(242,31,12,0.3);
    }
    .thm-links-list { gap:1.5rem; }
    .thm-link {
      position:relative; padding:8px 14px;
      border-radius:20px; display:grid; place-items:center; font-size:13px;
    }
    .thm-text, .thm-icon {
      grid-column:1/-1; grid-row:1/-1;
      transition:opacity ${CFG.HOVER_MS}ms ease, transform ${CFG.HOVER_MS}ms ease;
    }
    .thm-text { opacity:1; transform:scale(1); }
    .thm-icon { opacity:0; transform:scale(0.65); }
    .thm-link:hover .thm-icon, .thm-link.thm-active .thm-icon { opacity:1; transform:scale(1); }
    .thm-link:hover .thm-text, .thm-link.thm-active .thm-text { opacity:0; transform:scale(0.85); }
  }

  /* ════ MOBILE < 768px ════ */
  @media (max-width:767px) {

    .thm-nav {
      position:fixed !important;
      bottom:1.5rem !important; top:auto !important;
      left:50% !important; right:auto !important;
      display:flex !important; flex-direction:row !important; align-items:center !important;
      width:calc(100vw - 2rem) !important; max-width:420px !important;
      background:rgba(0,0,0,0.82) !important;
      backdrop-filter:blur(20px) !important;
      border:1px solid rgba(242,31,12,0.35) !important;
      border-radius:9999px !important;
      padding:0.6rem 1.2rem !important;
      z-index:1000 !important;
      box-shadow:0 8px 32px rgba(0,0,0,0.5) !important;
      /* MUST be visible — keyframe starts at translateY(50%) which is outside bounds.
         overflow:hidden would clip it invisible. border-radius provides the pill shape. */
      overflow:visible !important;
      visibility:hidden !important; opacity:0 !important;
      transform:translateX(-50%) translateY(24px) !important;
      transition:
        transform    ${CFG.MOBILE_ENTRY_MS}ms ${CFG.MOBILE_ENTRY_EASING},
        opacity      ${CFG.MOBILE_ENTRY_MS}ms ${CFG.MOBILE_ENTRY_EASING},
        visibility   0ms linear ${CFG.MOBILE_ENTRY_MS}ms,
        border-color 300ms ease, box-shadow 300ms ease;
    }

    .thm-nav.thm-visible {
      visibility:visible !important; opacity:1 !important;
      transform:translateX(-50%) translateY(0) !important;
      transition:
        transform    ${CFG.MOBILE_ENTRY_MS}ms ${CFG.MOBILE_ENTRY_EASING},
        opacity      ${CFG.MOBILE_ENTRY_MS}ms ${CFG.MOBILE_ENTRY_EASING},
        visibility   0ms linear 0ms,
        border-color 300ms ease, box-shadow 300ms ease !important;
    }

    /* Logo: always flex:0 auto — position controlled by JS via margin-left.
       margin-left:auto centres it; margin-left:0 left-aligns it.
       No !important on margins so JS inline styles can transition them. */
    .thm-nav .thm-logo {
      font-size: 1rem !important;
      flex: 0 0 auto !important;
      margin-left: auto;
      margin-right: auto;
      white-space: nowrap;
    }

    /* Wrapper: max-width 0→320px transition drives the expand/collapse.
       max-width transitions perfectly in all browsers. */
    /* Wrapper: max-width 0→320px and opacity 0→1 are both animated by JS.
       No !important on these so JS inline styles can override them. */
    .thm-nav .thm-links-wrapper {
      max-width: 0;
      overflow: hidden;
      opacity: 0;
      flex: 1 1 auto !important;
      min-width: 0;
    }

    /* Links list — evenly fills wrapper */
    .thm-links-list {
      display:flex !important; align-items:center !important;
      justify-content:space-evenly !important;
      gap:0 !important; width:100% !important; white-space:nowrap !important;
    }
    .thm-links-list > li {
      flex:1 !important; display:flex !important; justify-content:center !important;
      /* li clips vertical overflow so the translateY slide doesn't stick out of the pill row */
      overflow:hidden !important;
    }

    /* Mobile link: JS drives opacity/transform via inline styles + keyframe.
       opacity and animation have NO !important so JS el.style.* overrides them. */
    .thm-link {
      display:flex !important; flex-direction:column !important;
      align-items:center !important; gap:2px !important;
      padding:5px 2px !important; border-radius:12px !important;
      font-size:9px !important; letter-spacing:0.04em !important;
      width:100% !important;
      opacity:0;
      animation:none;
      transition:background ${CFG.HOVER_MS}ms ease, color ${CFG.HOVER_MS}ms ease !important;
    }

    .thm-text {
      display:block !important; grid-column:unset !important; grid-row:unset !important;
      opacity:1 !important; transform:none !important;
      font-size:9px !important; transition:none !important;
    }
    .thm-icon {
      display:block !important; grid-column:unset !important; grid-row:unset !important;
      opacity:1 !important; transform:none !important; transition:none !important;
    }
    .thm-link:hover .thm-text, .thm-link.thm-active .thm-text { opacity:1 !important; transform:none !important; }
    .thm-link:hover .thm-icon, .thm-link.thm-active .thm-icon { opacity:1 !important; transform:none !important; }
  }
`;

// ─── Inject CSS synchronously at module load — eliminates first-paint flash ───
// useEffect fires AFTER the first render, so without this the nav renders
// as unstyled HTML for one frame. Module-level execution happens before React.
if (typeof document !== 'undefined') {
  const existing = document.getElementById('thm-nav-styles');
  if (!existing) {
    const tag = document.createElement('style');
    tag.id = 'thm-nav-styles';
    tag.textContent = buildStyles();
    document.head.appendChild(tag);
  }
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface NavigationProps {
  currentPage: string;
  onPageChange: (page: 'home' | 'works' | 'services' | 'about' | 'contact' | 'careers' | 'admin' | 'employee') => void;
  isExpanded?: boolean;
  isAnimated?: boolean;
  onToggleExpand?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
const Navigation: React.FC<NavigationProps> = ({ currentPage, onPageChange }) => {
  const navRef          = useRef<HTMLElement>(null);
  const logoRef         = useRef<HTMLDivElement>(null);
  const wrapperRef      = useRef<HTMLDivElement>(null);
  const isMobileRef     = useRef(false);
  const tabsAnimated    = useRef(false);   // track whether tabs are currently shown

  const [isMobile,       setIsMobile]       = useState(false);
  const [mobileVisible,  setMobileVisible]  = useState(false);
  const [scrollExpanded, setScrollExpanded] = useState(false);

  // ── Breakpoint ────────────────────────────────────────────────────────────
  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      isMobileRef.current = mobile;
      setIsMobile(mobile);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ── Scroll listener ──────────────────────────────────────────────────────
  // Desktop: original instant expand/collapse (SCROLL_THRESHOLD = 0).
  // Mobile: collapse is debounced so the pill doesn't snap shut on an iOS
  //         momentum bounce back to the top.
  useEffect(() => {
    let collapseTimer: ReturnType<typeof setTimeout> | null = null;

    const onScroll = () => {
      const scrolled = window.scrollY > CFG.SCROLL_THRESHOLD;

      if (scrolled) {
        // Expand immediately on both platforms
        if (collapseTimer) { clearTimeout(collapseTimer); collapseTimer = null; }
        setScrollExpanded(true);
      } else {
        if (isMobileRef.current) {
          // Mobile: debounce the collapse so it feels stable
          if (!collapseTimer) {
            collapseTimer = setTimeout(() => {
              collapseTimer = null;
              setScrollExpanded(false);
            }, CFG.COLLAPSE_DEBOUNCE_MS);
          }
        } else {
          // Desktop: original instant collapse
          setScrollExpanded(false);
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (collapseTimer) clearTimeout(collapseTimer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Mobile pill entry ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!isMobile) {
      setMobileVisible(false);
      return;
    }
    setMobileVisible(false);
    const t = setTimeout(() => setMobileVisible(true), CFG.MOBILE_ENTRY_DELAY);
    return () => clearTimeout(t);
  }, [isMobile]);

  // ── Mobile layout: JS drives inline styles directly ───────────────────────
  // Timer refs live at component level (not inside the effect) so they survive
  // re-renders and can always be cancelled by the next effect run.
  const collapseWrapperTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collapseOverflowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearMobileTimers = useRef(() => {
    if (collapseWrapperTimer.current)  { clearTimeout(collapseWrapperTimer.current);  collapseWrapperTimer.current  = null; }
    if (collapseOverflowTimer.current) { clearTimeout(collapseOverflowTimer.current); collapseOverflowTimer.current = null; }
  });

  useEffect(() => {
    if (!isMobile) return;

    const logo    = logoRef.current;
    const wrapper = wrapperRef.current;
    const nav     = navRef.current;
    if (!logo || !wrapper || !nav) return;

    // Cancel any in-flight collapse timers immediately — this is what prevents
    // the stuck-in-center bug on Android when spamming scroll up/down.
    clearMobileTimers.current();

    const links  = nav.querySelectorAll<HTMLElement>('.thm-link');
    const LOGO_T    = `${CFG.LOGO_SLIDE_MS}ms ${CFG.LOGO_EASING}`;
    const WRAPPER_T = `${CFG.LOGO_SLIDE_MS + 40}ms ${CFG.LOGO_EASING}`;

    // Helper: immediately snap all tabs to hidden (used when interrupting an
    // in-progress animation so we start from a clean slate)
    const snapTabsHidden = () => {
      links.forEach(el => {
        el.style.animation = 'none';
        el.style.opacity   = '0';
        el.style.transform = 'translateY(50%)';
      });
    };

    if (scrollExpanded) {
      // ── EXPAND ────────────────────────────────────────────────────────────
      tabsAnimated.current = true;

      // Snap wrapper open instantly so tabs animate over a visible surface
      wrapper.style.transition = 'none';
      wrapper.style.overflow   = 'visible';
      // Then smoothly grow
      requestAnimationFrame(() => {
        wrapper.style.transition = `max-width ${WRAPPER_T}, opacity ${WRAPPER_T}`;
        wrapper.style.maxWidth   = '320px';
        wrapper.style.opacity    = '1';
      });

      // Logo slides left
      logo.style.transition  = `margin-left ${LOGO_T}`;
      logo.style.marginLeft  = '0';
      logo.style.marginRight = '8px';

      // Glow
      nav.style.transition  = `border-color 350ms ease, box-shadow 350ms ease`;
      nav.style.borderColor = 'rgba(242,31,12,0.65)';
      nav.style.boxShadow   = '0 8px 32px rgba(242,31,12,0.22)';

      // Stop any partial exit animations and fire entry keyframes
      snapTabsHidden();
      void nav.offsetHeight; // single reflow for all tabs
      links.forEach((el, i) => {
        const delay = CFG.TAB_FIRST_DELAY_MS + i * CFG.TAB_STAGGER_MS;
        el.style.animation = `thm-tab-in ${CFG.TAB_MS}ms ${CFG.TAB_EASING} ${delay}ms forwards`;
        const onEnd = () => {
          el.removeEventListener('animationend', onEnd);
          el.style.opacity   = '1';
          el.style.transform = 'translateY(0)';
          el.style.animation = 'none';
        };
        el.addEventListener('animationend', onEnd);
      });

    } else {
      // ── COLLAPSE ──────────────────────────────────────────────────────────
      tabsAnimated.current = false;

      // Total close time: delay + last-tab stagger + tab-out duration
      // = 0 + (n-1)*28 + 160 ≈ 272ms for 5 tabs, then logo slides in 420ms.
      const lastTabEnd = CFG.COLLAPSE_WRAPPER_DELAY_MS
        + (links.length - 1) * CFG.TAB_OUT_STAGGER_MS
        + CFG.TAB_OUT_MS;

      // Kill any in-progress entry animations, then play exit
      links.forEach((el, i) => {
        const delay = CFG.COLLAPSE_WRAPPER_DELAY_MS + i * CFG.TAB_OUT_STAGGER_MS;
        el.style.animation = 'none';
        void el.offsetHeight; // force reflow once per element
        el.style.animation = `thm-tab-out ${CFG.TAB_OUT_MS}ms cubic-bezier(0.4,0,0.6,1) ${delay}ms forwards`;
        const onOut = (ev: AnimationEvent) => {
          if ((ev.target as HTMLElement) !== el) return;
          el.removeEventListener('animationend', onOut as EventListener);
          el.style.opacity   = '0';
          el.style.transform = 'translateY(50%)';
          el.style.animation = 'none';
        };
        el.addEventListener('animationend', onOut as EventListener);
      });

      // Collapse wrapper + re-centre logo once all tabs are hidden
      collapseWrapperTimer.current = setTimeout(() => {
        collapseWrapperTimer.current = null;

        wrapper.style.transition = `max-width ${WRAPPER_T}, opacity ${CFG.LOGO_SLIDE_MS}ms ease`;
        wrapper.style.maxWidth   = '0';
        wrapper.style.opacity    = '0';

        logo.style.transition  = `margin-left ${LOGO_T}, margin-right ${LOGO_T}`;
        logo.style.marginLeft  = 'auto';
        logo.style.marginRight = 'auto';

        nav.style.transition  = `border-color 300ms ease, box-shadow 300ms ease`;
        nav.style.borderColor = 'rgba(242,31,12,0.35)';
        nav.style.boxShadow   = '0 8px 32px rgba(0,0,0,0.5)';

        // Lock overflow once wrapper has fully contracted
        collapseOverflowTimer.current = setTimeout(() => {
          collapseOverflowTimer.current = null;
          wrapper.style.overflow = 'hidden';
          // Absolute final safety pass — guarantees nothing bleeds through
          links.forEach(el => {
            el.style.opacity   = '0';
            el.style.transform = 'translateY(50%)';
            el.style.animation = 'none';
          });
        }, CFG.LOGO_SLIDE_MS + 40);

      }, lastTabEnd);
    }

    // Cleanup: cancel timers if the effect re-runs before they fire
    return clearMobileTimers.current;
  }, [isMobile, scrollExpanded]);

  // ── Desktop: animationend releases fill-mode so hover works ──────────────
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || isMobile) return;
    const handler = (e: AnimationEvent) => {
      const el = e.target as HTMLElement;
      if (!el.classList.contains('thm-link')) return;
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
      el.style.animation = 'none';
    };
    nav.addEventListener('animationend', handler);
    return () => nav.removeEventListener('animationend', handler);
  }, [isMobile]);

  // ── Classes ───────────────────────────────────────────────────────────────
  const classes = [
    'thm-nav',
    !isMobile && scrollExpanded ? 'thm-expanded' : '',
    isMobile  && mobileVisible  ? 'thm-visible'  : '',
  ].filter(Boolean).join(' ');

  const navItems = [
    { id: 'home'     as const, label: 'Home',     Icon: Home      },
    { id: 'works'    as const, label: 'Works',    Icon: Briefcase },
    { id: 'services' as const, label: 'Services', Icon: Settings  },
    { id: 'about'    as const, label: 'About',    Icon: User      },
    { id: 'contact'  as const, label: 'Contact',  Icon: Mail      },
  ];

  return (
    <nav ref={navRef} className={classes}>
      <div
        ref={logoRef}
        className="thm-logo futuristic-heading gradient-text"
        onClick={() => onPageChange('home')}
      >
        THM
      </div>

      <div ref={wrapperRef} className="thm-links-wrapper">
        <ul className="thm-links-list">
          {navItems.map(({ id, label, Icon }) => (
            <li key={id}>
              <div
                className={`thm-link${currentPage === id ? ' thm-active' : ''}`}
                onClick={() => onPageChange(id)}
              >
                <span className="thm-text">{label}</span>
                <Icon size={12} className="thm-icon" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;