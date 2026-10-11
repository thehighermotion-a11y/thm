import React, { useState, useEffect, useRef } from 'react';
import { ChevronUp } from 'lucide-react';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Home from './pages/Home';
import Works from './pages/Works';
import Services from './pages/Services';
import About from './pages/About';
import Contact from './pages/Contact';
import Careers from './pages/Careers';
import Admin from './pages/Admin';
import EmployeePortal from './pages/EmployeePortal';
import { SiteDataProvider } from './context/SiteDataContext';
import './styles/globals.css';

const pages = ['home', 'works', 'services', 'about', 'contact', 'careers', 'admin', 'employee'] as const;
type PageType = typeof pages[number];

// Block white flash: inject synchronously before any render.
if (typeof document !== 'undefined') {
  document.documentElement.style.backgroundColor = '#000';
  document.body.style.backgroundColor = '#000';
  if (!document.getElementById('thm-bg-fix')) {
    const s = document.createElement('style');
    s.id = 'thm-bg-fix';
    s.textContent = 'html,body,#root{background-color:#000!important}';
    document.head.insertBefore(s, document.head.firstChild);
  }
}

const APP_STYLES = `
  /* ── Black background immediately — prevents white flash on load ──────── */
  html, body, #root { background: #000 !important; }

  /* ── Go-to-top button ──────────────────────────────────────────────── */
  @keyframes goTopIn {
    from { opacity:0; transform:translateY(10px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .go-top-btn {
    position:fixed; bottom:2rem; right:2rem;
    width:44px; height:44px; border-radius:50%;
    background:rgba(0,0,0,0.6); backdrop-filter:blur(12px);
    border:1px solid rgba(242,31,12,0.4); color:#fff;
    display:flex; align-items:center; justify-content:center;
    z-index:200;
    transition:border-color 0.3s, box-shadow 0.3s, transform 0.2s;
    animation:goTopIn 0.3s ease forwards;
  }
  .go-top-btn:hover {
    border-color:rgba(255,255,255,0.8);
    box-shadow:0 0 20px rgba(255,255,255,0.12);
    transform:translateY(-3px);
  }
  .go-top-btn:active { transform:translateY(0); }
  @media (max-width:767px) {
    .go-top-btn { bottom:6rem; right:1rem; width:38px; height:38px; }
  }

  /* ── Cinematic loader ──────────────────────────────────────────────── */
  @keyframes loaderFadeIn  { from{opacity:0} to{opacity:1} }
  @keyframes loaderFadeOut { from{opacity:1} to{opacity:0; pointer-events:none} }
  @keyframes loaderTitleIn {
    from { opacity:0; letter-spacing:0.6em; transform:translateY(12px); }
    to   { opacity:1; letter-spacing:0.22em; transform:translateY(0); }
  }
  @keyframes loaderBarFill  { from{width:0} to{width:100%} }
  @keyframes loaderSubIn    { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
  @keyframes loaderScanLine {
    0%   { transform:translateY(-100vh) }
    100% { transform:translateY(100vh)  }
  }
  @keyframes loaderPulse {
    0%,100% { opacity:0.15 }
    50%     { opacity:0.35 }
  }

  .thm-loader {
    position:fixed; inset:0; z-index:9000;
    background:#000;
    display:flex; align-items:center; justify-content:center;
    animation: loaderFadeIn 0.4s ease forwards;
    overflow:hidden;
  }

  /* Subtle red vignette */
  .thm-loader::before {
    content:'';
    position:absolute; inset:0;
    background: radial-gradient(ellipse at center, transparent 40%, rgba(140,3,3,0.25) 100%);
    pointer-events:none;
  }

  /* Thin scan-line sweep */
  .thm-loader::after {
    content:'';
    position:absolute; left:0; right:0; height:2px;
    background: linear-gradient(90deg, transparent, rgba(242,31,12,0.5), transparent);
    animation: loaderScanLine 2.4s linear infinite;
    pointer-events:none;
  }

  /* Very subtle grid texture */
  .thm-loader-grid {
    position:absolute; inset:0;
    background-image:
      linear-gradient(rgba(242,31,12,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(242,31,12,0.04) 1px, transparent 1px);
    background-size: 60px 60px;
    animation: loaderPulse 3s ease-in-out infinite;
    pointer-events:none;
  }

  .thm-loader-content {
    position:relative; z-index:1;
    display:flex; flex-direction:column; align-items:center; gap:1.5rem;
    padding:2rem;
  }

  .thm-loader-eyebrow {
    font-family:'Orbitron','Inter',sans-serif;
    font-size:clamp(0.55rem, 1.2vw, 0.75rem);
    font-weight:700;
    color:rgba(242,31,12,0.7);
    letter-spacing:0.45em;
    text-transform:uppercase;
    opacity:0;
    animation: loaderSubIn 0.6s ease 0.2s forwards;
  }

  .thm-loader-title {
    font-family:'Orbitron','Inter',sans-serif;
    font-size:clamp(2rem, 6vw, 4.5rem);
    font-weight:900;
    color:#fff;
    text-align:center;
    text-transform:uppercase;
    line-height:1;
    opacity:0;
    animation: loaderTitleIn 1s cubic-bezier(0.16,1,0.3,1) 0.3s forwards;
  }

  .thm-loader-title span {
    background: linear-gradient(135deg, #F21F0C, #8C0303);
    -webkit-background-clip:text;
    -webkit-text-fill-color:transparent;
    background-clip:text;
  }

  /* Progress bar */
  .thm-loader-bar-wrap {
    width: clamp(200px, 40vw, 340px);
    opacity:0;
    animation: loaderSubIn 0.5s ease 0.9s forwards;
  }
  .thm-loader-bar-track {
    width:100%; height:1px;
    background:rgba(255,255,255,0.1);
    overflow:hidden; position:relative;
  }
  .thm-loader-bar-fill {
    height:100%; width:0;
    background: linear-gradient(90deg, #8C0303, #F21F0C, #FF4422);
    animation: loaderBarFill 2.4s cubic-bezier(0.4,0,0.2,1) 1s forwards;
    box-shadow: 0 0 8px rgba(242,31,12,0.6);
  }

  /* Status text */
  .thm-loader-status {
    font-family:'Inter',sans-serif;
    font-size:0.6rem;
    letter-spacing:0.3em;
    text-transform:uppercase;
    color:rgba(255,255,255,0.3);
    opacity:0;
    animation: loaderSubIn 0.5s ease 1.2s forwards;
  }

  /* Fade entire loader out at the end */
  .thm-loader.thm-loader-exit {
    animation: loaderFadeOut 0.6s ease forwards;
  }

  /* ── Works — video grid ────────────────────────────────────────────── */
  .video-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
  }
  @media (min-width: 640px)  { .video-grid { gap: 1.75rem; } }
  @media (min-width: 1024px) { .video-grid { grid-template-columns: repeat(3, 1fr); gap: 2rem; } }
  @media (min-width: 1280px) { .video-grid { grid-template-columns: repeat(4, 1fr); } }

  .video-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    transition: border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
  }
  .video-card:hover {
    border-color: rgba(242,31,12,0.35);
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0,0,0,0.4);
  }

  .video-thumbnail {
    position: relative;
    aspect-ratio: 16/9;
    overflow: hidden;
    background: #111;
  }
  .video-thumbnail img {
    width: 100%; height: 100%;
    object-fit: cover;
    transition: transform 0.4s ease;
  }
  .video-card:hover .video-thumbnail img { transform: scale(1.05); }

  .video-duration {
    position: absolute;
    bottom: 8px; right: 8px;
    background: rgba(0,0,0,0.8);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
    letter-spacing: 0.02em;
  }

  .video-info {
    padding: 0.875rem 1rem 1rem;
  }
  .video-title {
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    font-size: 0.8rem;
    color: rgba(255,255,255,0.9);
    line-height: 1.45;
    margin-bottom: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .video-meta {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 11px;
    color: rgba(255,255,255,0.4);
    margin-top: 0.35rem;
  }
  .video-views { display: flex; align-items: center; gap: 3px; }

  /* ── Modal ──────────────────────────────────────────────────────────── */
  .modal-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.85);
    backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
    z-index: 8000;
    overflow-y: auto;
  }
  .modal-content {
    position: relative;
    background: rgba(8,8,8,0.98);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px;
    width: 100%;
    max-width: 56rem;
  }
`;

export default function App() {
  // ── Hash-based routing ─────────────────────────────────────────────────────
  // Read the initial page from the URL hash so that a shared link like
  //   https://thehighermotion.com/#careers
  // loads the careers page directly, with no extra config needed.
  const getPageFromHash = (): PageType => {
    // 1. Check URL hash first (e.g. #admin, #employee, #works)
    const hash = window.location.hash.replace('#', '').toLowerCase().trim() as PageType;
    if (pages.includes(hash)) return hash;

    // 2. Check pathname (e.g. /admin, /employee, /works)
    const path = window.location.pathname.replace(/^\//, '').toLowerCase().trim() as PageType;
    if (pages.includes(path)) return path;

    return 'home';
  };

  const [page, setPage]             = useState<PageType>(getPageFromHash);
  const [transitioning, setTrans]   = useState(false);
  const [loading, setLoading]       = useState(() => {
    const initial = getPageFromHash();
    return initial !== 'admin' && initial !== 'employee';
  });
  const [loaderExit, setLoaderExit] = useState(false);
  const [navExpanded, setNavExp]    = useState(false);
  const [showTop, setShowTop]       = useState(false);
  const leaveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!document.getElementById('thm-app-styles')) {
      const s = document.createElement('style');
      s.id = 'thm-app-styles'; s.textContent = APP_STYLES;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => {
    if (!loading) return;
    const exitTimer   = setTimeout(() => setLoaderExit(true), 3100);
    const removeTimer = setTimeout(() => setLoading(false), 3500);
    return () => { clearTimeout(exitTimer); clearTimeout(removeTimer); };
  }, [loading]);

  // ── Keep URL hash in sync with current page ──────────────────────────────
  useEffect(() => {
    const newHash = page === 'home' ? '' : `#${page}`;
    if (window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash || window.location.pathname);
    }
  }, [page]);

  // ── Handle browser back/forward navigation ───────────────────────────────
  useEffect(() => {
    const onLocationChange = () => {
      const next = getPageFromHash();
      if (next !== page) changePage(next);
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const clearLeave = () => {
    if (leaveTimer.current) { clearTimeout(leaveTimer.current); leaveTimer.current = null; }
  };
  const tryCollapse = () => { if (window.scrollY === 0) setNavExp(false); };

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 50) { clearLeave(); setNavExp(true); }
      else if (window.scrollY === 0) tryCollapse();
    };
    const onLeave = () => { clearLeave(); leaveTimer.current = window.setTimeout(tryCollapse, 300); };
    window.addEventListener('scroll', onScroll);
    document.body.addEventListener('mouseleave', onLeave);
    if (window.scrollY > 50) setNavExp(true);

    // Keyboard shortcut (Ctrl+Shift+A) & URL Hash (#admin)
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setPage((prev) => (prev === 'admin' ? 'home' : 'admin'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (window.location.hash === '#admin') {
      setPage('admin');
    }
    if (window.location.hash === '#employee') {
      setPage('employee');
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      document.body.removeEventListener('mouseleave', onLeave);
      clearLeave();
    };
  }, []);

  const changePage = (p: PageType) => {
    if (p === page || transitioning) return;
    setTrans(true);
    setTimeout(() => { setPage(p); window.scrollTo(0, 0); setTrans(false); }, 300);
    if (window.scrollY === 0) tryCollapse();
  };

  const toggleNav = () => {
    clearLeave();
    if (window.scrollY > 50) setNavExp(true);
    else setNavExp(v => !v);
  };

  const renderPage = () => {
    switch (page) {
      case 'home':     return <Home     onPageChange={changePage} />;
      case 'works':    return <Works />;
      case 'services': return <Services onPageChange={changePage} />;
      case 'about':    return <About    onPageChange={changePage} />;
      case 'contact':  return <Contact />;
      case 'careers':  return <Careers />;
      case 'admin':    return <Admin          onPageChange={changePage} />;
      case 'employee': return <EmployeePortal onPageChange={changePage} />;
    }
  };

  if (loading) return (
    <div className={`thm-loader${loaderExit ? ' thm-loader-exit' : ''}`}>
      <div className="thm-loader-grid" />
      <div className="thm-loader-content">
        <div className="thm-loader-eyebrow">Post-Production Studio</div>
        <div className="thm-loader-title">
          THE <span>HIGHER</span><br />MOTION
        </div>
        <div className="thm-loader-bar-wrap">
          <div className="thm-loader-bar-track">
            <div className="thm-loader-bar-fill" />
          </div>
        </div>
        <div className="thm-loader-status">Initializing Experience</div>
      </div>
    </div>
  );

  return (
    <div className="app">
      <div className="space-background" />

      <Navigation
        currentPage={page}
        onPageChange={changePage}
        isExpanded={navExpanded}
        isAnimated={!transitioning}
        onToggleExpand={toggleNav}
      />

      {page !== 'admin' && page !== 'employee' && (
        <div className="fixed top-5 right-5 z-[500] hidden md:flex items-center gap-2">
          <button
            onClick={() => changePage('employee')}
            className="px-3 py-1.5 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-[11px] font-mono text-neutral-400 hover:text-white border border-neutral-800 backdrop-blur-md transition-all shadow-md flex items-center gap-1.5"
            title="Employee Workspace (or /employee)"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Crew Portal</span>
          </button>
          <button
            onClick={() => changePage('admin')}
            className="px-3 py-1.5 rounded-full bg-neutral-900/80 hover:bg-red-950/80 text-[11px] font-mono text-neutral-400 hover:text-red-300 border border-neutral-800 hover:border-red-500/40 backdrop-blur-md transition-all shadow-md flex items-center gap-1.5"
            title="Admin Control Panel (or /admin or Ctrl+Shift+A)"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            <span>Studio Admin</span>
          </button>
        </div>
      )}

      <main className={`page-container ${transitioning ? 'transitioning' : ''}`}>
        {renderPage()}
      </main>

      <Footer onPageChange={changePage} />

      {showTop && (
        <button
          className="go-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
        >
          <ChevronUp size={20} />
        </button>
      )}
    </div>
  );
}