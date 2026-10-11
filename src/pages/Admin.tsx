import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Lock,
  Unlock,
  Film,
  Layers,
  Settings,
  Plus,
  Trash2,
  Edit2,
  X,
  Eye,
  ArrowUp,
  ArrowDown,
  Download,
  CheckCircle,
  Key,
  ShieldAlert,
  Users,
  FolderOpen,
  Mail,
  UserCheck,
  Calendar,
  ExternalLink,
  Clock,
  CreditCard,
  FileCheck,
  Check,
  MessageSquare,
  Copy,
  Briefcase,
  AlertTriangle,
  UserPlus,
  QrCode,
  LogOut,
  GraduationCap,
  BookOpen,
  Sparkles,
  Sliders,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { extractYoutubeId, getYoutubeThumb } from '../data/defaultData';
import { fetchYoutubeVideoMetadata } from '../utils/youtubeMeta';
import {
  ReelScene,
  MarqueeItem,
  Project,
  ProjectCategory,
  Employee,
  EmployeeResource,
  ResourceCategory,
  BankDetails,
  EmployeeDocument,
  DocumentStatus,
  EmployeeWorkLog,
  WorkStatus,
  ProductionAsset,
  TrainingMaterial,
} from '../types/siteData';

interface AdminProps {
  onPageChange: (page: 'home' | 'works' | 'services' | 'about' | 'contact' | 'careers' | 'admin' | 'employee') => void;
}

type TabType = 'hero' | 'marquee' | 'works' | 'employees' | 'worktracker' | 'assets' | 'training' | 'settings';

export const Admin: React.FC<AdminProps> = ({ onPageChange }) => {
  const {
    data,
    isAuthenticated,
    login,
    logout,
    addHeroScene,
    updateHeroScene,
    deleteHeroScene,
    moveHeroScene,
    addMarqueeItem,
    updateMarqueeItem,
    deleteMarqueeItem,
    addProject,
    updateProject,
    deleteProject,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    updateBankDetails,
    updateDocumentStatus,
    addWorkLog,
    updateWorkLog,
    deleteWorkLog,
    updateWorkLogStatus,
    addResource,
    updateResource,
    deleteResource,
    addProductionAsset,
    updateProductionAsset,
    deleteProductionAsset,
    addAssetSubOption,
    updateAssetSubOption,
    deleteAssetSubOption,
    addTrainingMaterial,
    updateTrainingMaterial,
    deleteTrainingMaterial,
    addTrainingSubOption,
    updateTrainingSubOption,
    deleteTrainingSubOption,
    updateStats,
    changeAdminPasscode,
    resetToDefaults,
    exportDataJson,
  } = useSiteData();

  // Authentication State
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>('hero');

  // Modal portal root element
  const modalTarget = typeof document !== 'undefined'
    ? (document.getElementById('modal-root') || document.body)
    : null;

  // Hero Reel Modal/Form State
  const [editingScene, setEditingScene] = useState<ReelScene | null>(null);
  const [isAddingScene, setIsAddingScene] = useState(false);
  const [sceneForm, setSceneForm] = useState({
    title: '',
    client: '',
    youtubeUrl: '',
    views: '2.5M Views',
    category: 'High-Speed Pursuit',
    startSec: 15,
  });

  // Marquee State
  const [marqueeTrack, setMarqueeTrack] = useState<'row1' | 'row2'>('row1');
  const [editingMarquee, setEditingMarquee] = useState<MarqueeItem | null>(null);
  const [isAddingMarquee, setIsAddingMarquee] = useState(false);
  const [marqueeForm, setMarqueeForm] = useState({
    title: '',
    youtubeUrl: '',
    category: 'Bodycam / True Crime',
    channel: 'CBC Bodycam',
    views: '2.1M',
    duration: '18:40',
  });

  // Works / Projects State
  const [worksFilter, setWorksFilter] = useState<string>('All');
  const [worksSearch, setWorksSearch] = useState('');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    category: 'Bodycam' as ProjectCategory,
    channel: 'CBC Bodycam',
    youtubeUrl: '',
    description: '',
    views: '2.5M',
    duration: '20:15',
    tags: 'Bodycam, True Crime, CBC',
  });

  // Employee Form State
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    passcode: 'thm123',
    role: 'Documentary Editor',
    department: 'Editorial & Finishing',
    joinDate: new Date().toISOString().slice(0, 10),
    status: 'Active' as 'Active' | 'Onboarding' | 'Leave',
    phone: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    notes: '',
  });

  // Employee Profile, Bank & KYC Inspection Modal State
  const [inspectingEmployee, setInspectingEmployee] = useState<Employee | null>(null);
  const [docNotesState, setDocNotesState] = useState<{ [docId: string]: string }>({});
  const [copiedPayroll, setCopiedPayroll] = useState(false);

  // Studio Work Tracker State
  const [workFilterEmp, setWorkFilterEmp] = useState('All');
  const [workFilterStatus, setWorkFilterStatus] = useState('All');
  const [workFilterCat, setWorkFilterCat] = useState('All');
  const [feedbackModalLog, setFeedbackModalLog] = useState<EmployeeWorkLog | null>(null);
  const [feedbackNote, setFeedbackNote] = useState('');

  // ── Production Assets State & Suboptions ──
  const [assetFilterSubOption, setAssetFilterSubOption] = useState<string>('All');
  const [assetSearch, setAssetSearch] = useState('');
  const [editingAsset, setEditingAsset] = useState<ProductionAsset | null>(null);
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [isManagingAssetSubOptions, setIsManagingAssetSubOptions] = useState(false);
  const [newAssetSubOptionInput, setNewAssetSubOptionInput] = useState('');
  const [editingAssetSubOption, setEditingAssetSubOption] = useState<{ oldName: string; newName: string } | null>(null);
  const [assetForm, setAssetForm] = useState({
    title: '',
    subOption: '',
    description: '',
    url: 'https://drive.google.com',
    fileType: '.CUBE / ZIP',
    size: '50 MB',
    version: 'v1.0',
    newSubOptionInline: '',
  });

  // ── Training Materials State & Suboptions ──
  const [trainingFilterSubOption, setTrainingFilterSubOption] = useState<string>('All');
  const [trainingSearch, setTrainingSearch] = useState('');
  const [editingTraining, setEditingTraining] = useState<TrainingMaterial | null>(null);
  const [isAddingTraining, setIsAddingTraining] = useState(false);
  const [isManagingTrainingSubOptions, setIsManagingTrainingSubOptions] = useState(false);
  const [newTrainingSubOptionInput, setNewTrainingSubOptionInput] = useState('');
  const [editingTrainingSubOption, setEditingTrainingSubOption] = useState<{ oldName: string; newName: string } | null>(null);
  const [trainingForm, setTrainingForm] = useState({
    title: '',
    subOption: '',
    description: '',
    url: 'https://notion.so',
    videoUrl: '',
    duration: '30 mins',
    level: 'Intermediate' as 'Beginner' | 'Intermediate' | 'Advanced' | 'Masterclass',
    instructor: 'Alex Vance (Lead Editor)',
    fileType: 'VIDEO COURSE',
    size: '100 MB',
    newSubOptionInline: '',
  });

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ── Auto-Fetch YouTube Metadata States & Handlers ──
  const [isFetchingHeroMeta, setIsFetchingHeroMeta] = useState(false);
  const [heroMetaStatus, setHeroMetaStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [isFetchingProjectMeta, setIsFetchingProjectMeta] = useState(false);
  const [projectMetaStatus, setProjectMetaStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [isFetchingMarqueeMeta, setIsFetchingMarqueeMeta] = useState(false);
  const [marqueeMetaStatus, setMarqueeMetaStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [youtubeApiKey, setYoutubeApiKey] = useState(() => {
    try {
      return localStorage.getItem('thm_youtube_api_key') || '';
    } catch {
      return '';
    }
  });

  const handleAutoFetchHero = async (urlInput?: string) => {
    const target = urlInput !== undefined ? urlInput : sceneForm.youtubeUrl;
    const ytid = extractYoutubeId(target);
    if (!ytid) {
      setHeroMetaStatus({ type: 'error', msg: 'Please enter a valid YouTube link or ID first.' });
      return;
    }
    setIsFetchingHeroMeta(true);
    setHeroMetaStatus(null);
    try {
      const res = await fetchYoutubeVideoMetadata(target, { viewsWithSuffix: true });
      if (res.success) {
        setSceneForm((prev) => ({
          ...prev,
          title: res.title || prev.title,
          client: res.channel || prev.client,
          views: res.views || prev.views,
        }));
        setHeroMetaStatus({
          type: 'success',
          msg: `Fetched "${res.title.slice(0, 32)}..." (${res.channel} • ${res.views})`,
        });
      } else {
        setHeroMetaStatus({ type: 'error', msg: res.error || 'Could not fetch video info' });
      }
    } catch {
      setHeroMetaStatus({ type: 'error', msg: 'Network error fetching video metadata' });
    } finally {
      setIsFetchingHeroMeta(false);
    }
  };

  const handleAutoFetchProject = async (urlInput?: string) => {
    const target = urlInput !== undefined ? urlInput : projectForm.youtubeUrl;
    const ytid = extractYoutubeId(target);
    if (!ytid) {
      setProjectMetaStatus({ type: 'error', msg: 'Please enter a valid YouTube link or ID first.' });
      return;
    }
    setIsFetchingProjectMeta(true);
    setProjectMetaStatus(null);
    try {
      const res = await fetchYoutubeVideoMetadata(target, { viewsWithSuffix: false });
      if (res.success) {
        setProjectForm((prev) => ({
          ...prev,
          title: res.title || prev.title,
          channel: res.channel || prev.channel,
          views: res.views || prev.views,
          duration: res.duration || prev.duration,
          description: prev.description || `High-energy cinematic documentary edit produced for ${res.channel}.`,
        }));
        setProjectMetaStatus({
          type: 'success',
          msg: `Fetched "${res.title.slice(0, 32)}..." (${res.channel} • ${res.views} views)`,
        });
      } else {
        setProjectMetaStatus({ type: 'error', msg: res.error || 'Could not fetch video info' });
      }
    } catch {
      setProjectMetaStatus({ type: 'error', msg: 'Network error fetching video metadata' });
    } finally {
      setIsFetchingProjectMeta(false);
    }
  };

  const handleAutoFetchMarquee = async (urlInput?: string) => {
    const target = urlInput !== undefined ? urlInput : marqueeForm.youtubeUrl;
    const ytid = extractYoutubeId(target);
    if (!ytid) {
      setMarqueeMetaStatus({ type: 'error', msg: 'Please enter a valid YouTube link or ID first.' });
      return;
    }
    setIsFetchingMarqueeMeta(true);
    setMarqueeMetaStatus(null);
    try {
      const res = await fetchYoutubeVideoMetadata(target, { viewsWithSuffix: false });
      if (res.success) {
        setMarqueeForm((prev) => ({
          ...prev,
          title: res.title || prev.title,
          channel: res.channel || prev.channel,
          views: res.views || prev.views,
          duration: res.duration || prev.duration,
        }));
        setMarqueeMetaStatus({
          type: 'success',
          msg: `Fetched "${res.title.slice(0, 32)}..." (${res.channel} • ${res.views} views)`,
        });
      } else {
        setMarqueeMetaStatus({ type: 'error', msg: res.error || 'Could not fetch video info' });
      }
    } catch {
      setMarqueeMetaStatus({ type: 'error', msg: 'Network error fetching video metadata' });
    } finally {
      setIsFetchingMarqueeMeta(false);
    }
  };

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(passcode)) {
      setLoginError(false);
      setPasscode('');
      showToast('Welcome to Studio Dashboard');
    } else {
      setLoginError(true);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. SIMPLE LOCK SCREEN
  // ─────────────────────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-black">
        <div className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center shadow-xl">
          <div className="w-12 h-12 rounded-full bg-red-600/10 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto mb-4">
            <Lock size={20} />
          </div>

          <h2 className="text-xl font-bold text-white mb-1">Studio Admin</h2>
          <p className="text-xs text-neutral-400 mb-6">
            Enter admin passcode to manage site content and staff.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setLoginError(false);
                }}
                placeholder="Passcode"
                className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-4 py-2.5 text-white text-center text-sm tracking-wider focus:outline-none"
                autoFocus
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-400">Incorrect passcode. Try again.</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs tracking-wider transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
            <span>Passcode: <strong className="text-neutral-300">thm2026</strong></span>
            <button onClick={() => onPageChange('home')} className="hover:text-white underline">
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. SIMPLIFIED GRAPHIC DASHBOARD
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-8 bg-black text-neutral-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-[9999] bg-neutral-900 border border-neutral-700 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-mono animate-fade-in">
          <CheckCircle size={14} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* ── LEFT DASHBOARD PANEL (SIDEBAR) ── */}
          <aside className="w-full lg:w-72 shrink-0 bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 sm:p-5 backdrop-blur-xl lg:sticky lg:top-24 space-y-6">
            {/* Studio Branding */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                <span className="text-[11px] font-mono uppercase tracking-widest text-red-500 font-bold">
                  STUDIO CONTROL
                </span>
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight">Admin Dashboard</h2>
              <p className="text-[11px] text-neutral-400">The Higher Motion Productions</p>
            </div>

            {/* Quick Action: Add New Employee to System */}
            <button
              onClick={() => {
                setActiveTab('employees');
                setEmployeeForm({
                  name: '',
                  email: '',
                  passcode: 'thm123',
                  role: 'Lead Documentary Editor',
                  department: 'Editorial & Finishing',
                  joinDate: new Date().toISOString().slice(0, 10),
                  status: 'Active',
                  phone: '',
                  address: '',
                  emergencyContact: '',
                  emergencyPhone: '',
                  notes: '',
                });
                setIsAddingEmployee(true);
              }}
              className="w-full py-2.5 px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2 group"
            >
              <UserPlus size={15} />
              <span>+ Add New Employee</span>
            </button>

            {/* Sidebar Navigation */}
            <nav className="space-y-1">
              <span className="text-[10px] uppercase font-mono text-neutral-500 px-2 block mb-1">Main Navigation</span>
              {[
                { id: 'hero', label: 'Hero Reels', icon: Film, count: data.heroScenes.length },
                { id: 'marquee', label: 'Marquee Clips', icon: Layers, count: data.marqueeRowOne.length + data.marqueeRowTwo.length },
                { id: 'works', label: 'Works Catalog', icon: Eye, count: data.projects.length },
                { id: 'employees', label: 'Crew & Profiles', icon: Users, count: data.employees.length },
                { id: 'worktracker', label: 'Studio Work Tracker', icon: Clock, count: (data.workLogs || []).length },
                { id: 'assets', label: 'Production Assets', icon: FolderOpen, count: (data.productionAssets || []).length },
                { id: 'training', label: 'Training Materials', icon: GraduationCap, count: (data.trainingMaterials || []).length },
                { id: 'settings', label: 'Stats & Settings', icon: Settings },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      active
                        ? 'bg-neutral-800 text-white font-semibold border border-neutral-700 shadow-sm'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={15} className={active ? 'text-red-500' : 'text-neutral-500'} />
                      <span>{tab.label}</span>
                    </div>
                    {tab.count !== undefined && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                        active ? 'bg-neutral-700 text-white' : 'bg-neutral-800 text-neutral-400'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Bottom Quick Links */}
            <div className="pt-4 border-t border-neutral-800 space-y-1.5">
              <span className="text-[10px] uppercase font-mono text-neutral-500 px-2 block mb-1">Studio Links</span>
              <button
                onClick={() => onPageChange('employee')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/60 transition-colors"
              >
                <span>Crew Workspace</span>
                <ExternalLink size={12} className="opacity-50" />
              </button>
              <button
                onClick={() => onPageChange('home')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/60 transition-colors"
              >
                <span>Live Website</span>
                <ExternalLink size={12} className="opacity-50" />
              </button>
              <button
                onClick={exportDataJson}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/60 transition-colors"
              >
                <span>Export Backup</span>
                <Download size={12} className="opacity-50" />
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-red-400 hover:text-white hover:bg-red-600/20 border border-red-500/20 transition-colors font-medium mt-2"
              >
                <span>Sign Out</span>
                <LogOut size={12} />
              </button>
            </div>
          </aside>

          {/* ── MAIN CONTENT AREA ── */}
          <main className="flex-1 min-w-0 w-full space-y-6">

        {/* ── TAB 1: HERO BACKGROUND REELS ─────────────────────────────────── */}
        {activeTab === 'hero' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Hero Background Video Reels</h3>
                <p className="text-xs text-neutral-400">
                  Videos that play seamlessly in the background of the hero section.
                </p>
              </div>
              <button
                onClick={() => {
                  setSceneForm({
                    title: '',
                    client: 'CBC Bodycam',
                    youtubeUrl: '',
                    views: '2.5M Views',
                    category: 'Bodycam / Pursuit',
                    startSec: 15,
                  });
                  setIsAddingScene(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors"
              >
                <Plus size={14} />
                <span>Add Reel</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.heroScenes.map((scene, idx) => (
                <div
                  key={scene.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative aspect-video w-full bg-black">
                    <img
                      src={`https://img.youtube.com/vi/${scene.youtubeId}/hqdefault.jpg`}
                      alt={scene.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-neutral-900/90 text-red-400 text-[10px] font-mono px-2 py-0.5 rounded border border-neutral-700">
                      REEL 0{idx + 1}
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 bg-black/80 text-[10px] font-mono px-2 py-0.5 rounded text-neutral-300">
                      Starts @ {scene.startSec || 10}s
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-mono text-neutral-400 mb-1">
                        {scene.client} • {scene.views}
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white mb-3 line-clamp-2">
                        {scene.title}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveHeroScene(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 disabled:opacity-20 text-neutral-300"
                          title="Move Up"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          onClick={() => moveHeroScene(idx, 'down')}
                          disabled={idx === data.heroScenes.length - 1}
                          className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 disabled:opacity-20 text-neutral-300"
                          title="Move Down"
                        >
                          <ArrowDown size={13} />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingScene(scene);
                            setSceneForm({
                              title: scene.title,
                              client: scene.client,
                              youtubeUrl: `https://youtu.be/${scene.youtubeId}`,
                              views: scene.views,
                              category: scene.category,
                              startSec: scene.startSec || 15,
                            });
                          }}
                          className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${scene.title}"?`)) {
                              deleteHeroScene(scene.id);
                              showToast('Reel deleted');
                            }
                          }}
                          className="p-1.5 rounded bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal: Add/Edit Reel */}
            {(isAddingScene || editingScene) && modalTarget && createPortal(
              <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-md w-full shadow-2xl relative">
                  <button
                    onClick={() => {
                      setIsAddingScene(false);
                      setEditingScene(null);
                    }}
                    className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>

                  <h3 className="text-base font-bold text-white mb-4">
                    {editingScene ? 'Edit Background Reel' : 'Add Background Reel'}
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] text-neutral-400">YouTube URL or ID</label>
                        <span className="text-[10px] text-neutral-500">Auto-fetches title, channel & views</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={sceneForm.youtubeUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSceneForm({ ...sceneForm, youtubeUrl: val });
                            if (val.includes('youtu') || val.length === 11) {
                              handleAutoFetchHero(val);
                            }
                          }}
                          onPaste={(e) => {
                            const pasted = e.clipboardData.getData('text');
                            if (pasted) {
                              handleAutoFetchHero(pasted);
                            }
                          }}
                          placeholder="https://youtu.be/... or video ID"
                          className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isFetchingHeroMeta}
                          onClick={() => handleAutoFetchHero()}
                          className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors border border-neutral-700 shrink-0"
                          title="Auto-fetch video title, channel & live views"
                        >
                          {isFetchingHeroMeta ? (
                            <>
                              <Loader2 size={13} className="animate-spin text-red-500" />
                              <span className="hidden sm:inline">Fetching...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={13} className="text-yellow-400" />
                              <span>Auto-Fetch</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Status feedback */}
                      {isFetchingHeroMeta && (
                        <p className="text-[11px] text-yellow-400 flex items-center gap-1.5 mt-1.5 animate-pulse">
                          <Loader2 size={12} className="animate-spin" />
                          <span>Fetching live YouTube data (Title, Channel, Views)...</span>
                        </p>
                      )}
                      {!isFetchingHeroMeta && heroMetaStatus && (
                        <p
                          className={`text-[11px] flex items-center gap-1.5 mt-1.5 ${
                            heroMetaStatus.type === 'success' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {heroMetaStatus.type === 'success' ? <Check size={12} /> : null}
                          <span>{heroMetaStatus.msg}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1">Title</label>
                      <input
                        type="text"
                        value={sceneForm.title}
                        onChange={(e) => setSceneForm({ ...sceneForm, title: e.target.value })}
                        placeholder="Title"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Client / Channel</label>
                        <input
                          type="text"
                          value={sceneForm.client}
                          onChange={(e) => setSceneForm({ ...sceneForm, client: e.target.value })}
                          placeholder="e.g. CBC Bodycam"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Live Views</label>
                        <input
                          type="text"
                          value={sceneForm.views}
                          onChange={(e) => setSceneForm({ ...sceneForm, views: e.target.value })}
                          placeholder="e.g. 2.5M Views"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-3 flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setIsAddingScene(false);
                          setEditingScene(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-xs text-neutral-300"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          const ytId = extractYoutubeId(sceneForm.youtubeUrl);
                          if (!ytId || !sceneForm.title) {
                            alert('Please provide valid YouTube link and title');
                            return;
                          }
                          if (editingScene) {
                            updateHeroScene(editingScene.id, {
                              youtubeId: ytId,
                              title: sceneForm.title,
                              client: sceneForm.client,
                              views: sceneForm.views,
                              category: sceneForm.category,
                              startSec: sceneForm.startSec,
                            });
                            showToast('Reel updated');
                          } else {
                            addHeroScene({
                              youtubeId: ytId,
                              title: sceneForm.title,
                              client: sceneForm.client,
                              views: sceneForm.views,
                              category: sceneForm.category,
                              startSec: sceneForm.startSec,
                            });
                            showToast('Reel added');
                          }
                          setIsAddingScene(false);
                          setEditingScene(null);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>,
              modalTarget
            )}
          </div>
        )}

        {/* ── TAB 2: MARQUEE TICKER ────────────────────────────────────────── */}
        {activeTab === 'marquee' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">The Wall of Motion (Marquee)</h3>
                <p className="text-xs text-neutral-400">
                  Manage the video cards drifting across the home page ribbon.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex p-1 bg-neutral-900 rounded-lg border border-neutral-800">
                  <button
                    onClick={() => setMarqueeTrack('row1')}
                    className={`px-3 py-1 rounded text-xs ${
                      marqueeTrack === 'row1' ? 'bg-neutral-800 text-white font-semibold' : 'text-neutral-400'
                    }`}
                  >
                    Track 1
                  </button>
                  <button
                    onClick={() => setMarqueeTrack('row2')}
                    className={`px-3 py-1 rounded text-xs ${
                      marqueeTrack === 'row2' ? 'bg-neutral-800 text-white font-semibold' : 'text-neutral-400'
                    }`}
                  >
                    Track 2
                  </button>
                </div>

                <button
                  onClick={() => {
                    setMarqueeForm({
                      title: '',
                      youtubeUrl: '',
                      category: 'Bodycam / True Crime',
                      channel: 'CBC Bodycam',
                      views: '2.5M',
                      duration: '21:10',
                    });
                    setIsAddingMarquee(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
                >
                  + Add Card
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(marqueeTrack === 'row1' ? data.marqueeRowOne : data.marqueeRowTwo).map((item) => (
                <div
                  key={item.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-start gap-3"
                >
                  <img
                    src={`https://img.youtube.com/vi/${item.youtubeId}/mqdefault.jpg`}
                    alt={item.title}
                    className="w-24 aspect-video rounded object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] text-neutral-400 truncate mb-0.5">
                      {item.channel} • {item.views}
                    </div>
                    <h5 className="text-xs font-bold text-white line-clamp-1 mb-2">{item.title}</h5>

                    <div className="flex items-center justify-between text-[10px] text-neutral-500 pt-1 border-t border-neutral-800">
                      <span>{item.duration}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingMarquee(item);
                            setMarqueeForm({
                              title: item.title,
                              youtubeUrl: `https://youtu.be/${item.youtubeId}`,
                              category: item.category,
                              channel: item.channel,
                              views: item.views,
                              duration: item.duration,
                            });
                          }}
                          className="hover:text-white"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove "${item.title}"?`)) {
                              deleteMarqueeItem(marqueeTrack, item.id);
                              showToast('Marquee card removed');
                            }
                          }}
                          className="hover:text-red-400"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal: Add/Edit Marquee Card */}
            {(isAddingMarquee || editingMarquee) && modalTarget && createPortal(
              <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-md w-full shadow-2xl relative">
                  <button
                    onClick={() => {
                      setIsAddingMarquee(false);
                      setEditingMarquee(null);
                      setMarqueeMetaStatus(null);
                    }}
                    className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>

                  <h3 className="text-base font-bold text-white mb-4">
                    {editingMarquee ? 'Edit Marquee Card' : 'Add Marquee Card'}
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] text-neutral-400">YouTube URL or ID</label>
                        <span className="text-[10px] text-neutral-500">Auto-fetches title, channel, views</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={marqueeForm.youtubeUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMarqueeForm({ ...marqueeForm, youtubeUrl: val });
                            if (val.includes('youtu') || val.length === 11) {
                              handleAutoFetchMarquee(val);
                            }
                          }}
                          onPaste={(e) => {
                            const pasted = e.clipboardData.getData('text');
                            if (pasted) {
                              handleAutoFetchMarquee(pasted);
                            }
                          }}
                          placeholder="https://youtu.be/... or video ID"
                          className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isFetchingMarqueeMeta}
                          onClick={() => handleAutoFetchMarquee()}
                          className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors border border-neutral-700 shrink-0"
                          title="Auto-fetch video info"
                        >
                          {isFetchingMarqueeMeta ? (
                            <>
                              <Loader2 size={13} className="animate-spin text-red-500" />
                              <span className="hidden sm:inline">Fetching...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={13} className="text-yellow-400" />
                              <span>Auto-Fetch</span>
                            </>
                          )}
                        </button>
                      </div>

                      {isFetchingMarqueeMeta && (
                        <p className="text-[11px] text-yellow-400 flex items-center gap-1.5 mt-1.5 animate-pulse">
                          <Loader2 size={12} className="animate-spin" />
                          <span>Fetching video data from YouTube...</span>
                        </p>
                      )}
                      {!isFetchingMarqueeMeta && marqueeMetaStatus && (
                        <p
                          className={`text-[11px] flex items-center gap-1.5 mt-1.5 ${
                            marqueeMetaStatus.type === 'success' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {marqueeMetaStatus.type === 'success' ? <Check size={12} /> : null}
                          <span>{marqueeMetaStatus.msg}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1">Title</label>
                      <input
                        type="text"
                        value={marqueeForm.title}
                        onChange={(e) => setMarqueeForm({ ...marqueeForm, title: e.target.value })}
                        placeholder="Video Title"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Channel Name</label>
                        <input
                          type="text"
                          value={marqueeForm.channel}
                          onChange={(e) => setMarqueeForm({ ...marqueeForm, channel: e.target.value })}
                          placeholder="e.g. CBC Bodycam"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Category</label>
                        <input
                          type="text"
                          value={marqueeForm.category}
                          onChange={(e) => setMarqueeForm({ ...marqueeForm, category: e.target.value })}
                          placeholder="Bodycam / True Crime"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Live Views</label>
                        <input
                          type="text"
                          value={marqueeForm.views}
                          onChange={(e) => setMarqueeForm({ ...marqueeForm, views: e.target.value })}
                          placeholder="2.1M"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Duration</label>
                        <input
                          type="text"
                          value={marqueeForm.duration}
                          onChange={(e) => setMarqueeForm({ ...marqueeForm, duration: e.target.value })}
                          placeholder="18:40"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-3 flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setIsAddingMarquee(false);
                          setEditingMarquee(null);
                          setMarqueeMetaStatus(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-xs text-neutral-300"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          const ytId = extractYoutubeId(marqueeForm.youtubeUrl);
                          if (!ytId || !marqueeForm.title) {
                            alert('Please provide valid YouTube link and title');
                            return;
                          }
                          if (editingMarquee) {
                            updateMarqueeItem(marqueeTrack, editingMarquee.id, {
                              youtubeId: ytId,
                              title: marqueeForm.title,
                              channel: marqueeForm.channel,
                              category: marqueeForm.category,
                              views: marqueeForm.views,
                              duration: marqueeForm.duration,
                            });
                            showToast('Marquee card updated');
                          } else {
                            addMarqueeItem(marqueeTrack, {
                              youtubeId: ytId,
                              title: marqueeForm.title,
                              channel: marqueeForm.channel,
                              category: marqueeForm.category,
                              views: marqueeForm.views,
                              duration: marqueeForm.duration,
                            });
                            showToast('Marquee card added');
                          }
                          setIsAddingMarquee(false);
                          setEditingMarquee(null);
                          setMarqueeMetaStatus(null);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>,
              modalTarget
            )}
          </div>
        )}

        {/* ── TAB 3: WORKS PORTFOLIO ────────────────────────────────────────── */}
        {activeTab === 'works' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white">Portfolio Works Catalog</h3>
                <p className="text-xs text-neutral-400">All project videos shown on the Works page.</p>
              </div>

              <button
                onClick={() => {
                  setProjectForm({
                    title: '',
                    category: 'Bodycam',
                    channel: 'CBC Bodycam',
                    youtubeUrl: '',
                    description: '',
                    views: '2.5M',
                    duration: '22:15',
                    tags: 'Bodycam, True Crime, CBC',
                  });
                  setIsAddingProject(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium self-start"
              >
                + Add Project
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Search projects..."
                value={worksSearch}
                onChange={(e) => setWorksSearch(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
              />

              <div className="flex overflow-x-auto gap-1">
                {['All', 'Bodycam', 'Courtroom', 'True Crime', 'Tech', 'Podcast'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setWorksFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      worksFilter === cat
                        ? 'bg-neutral-800 text-white font-semibold'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.projects
                .filter((p) => {
                  const matchesCat = worksFilter === 'All' || p.category === worksFilter;
                  const q = worksSearch.toLowerCase();
                  const matchesSearch =
                    !q ||
                    p.title.toLowerCase().includes(q) ||
                    (p.channel && p.channel.toLowerCase().includes(q));
                  return matchesCat && matchesSearch;
                })
                .map((project) => (
                  <div
                    key={project.id}
                    className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative aspect-video w-full bg-black">
                      <img
                        src={project.thumbnail || getYoutubeThumb(project.youtubeId || '')}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded text-[10px] text-neutral-300 font-mono">
                        {project.category}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] text-neutral-500 mb-1">
                          {project.channel} • {project.views}
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-white mb-2 line-clamp-2">
                          {project.title}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-neutral-800 text-[11px]">
                        <span className="text-neutral-500 font-mono">#{project.id}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingProject(project);
                              setProjectForm({
                                title: project.title,
                                category: project.category,
                                channel: project.channel || '',
                                youtubeUrl: project.externalUrl || `https://youtu.be/${project.youtubeId}`,
                                description: project.description,
                                views: project.views || '1.0M',
                                duration: project.duration || '20:00',
                                tags: project.tags.join(', '),
                              });
                            }}
                            className="p-1 text-neutral-400 hover:text-white"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete project "${project.title}"?`)) {
                                deleteProject(project.id);
                                showToast('Project deleted');
                              }
                            }}
                            className="p-1 text-neutral-500 hover:text-red-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Modal: Add/Edit Portfolio Project */}
            {(isAddingProject || editingProject) && modalTarget && createPortal(
              <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
                  <button
                    onClick={() => {
                      setIsAddingProject(false);
                      setEditingProject(null);
                      setProjectMetaStatus(null);
                    }}
                    className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>

                  <h3 className="text-base font-bold text-white mb-4">
                    {editingProject ? 'Edit Portfolio Project' : 'Add New Portfolio Project'}
                  </h3>

                  <div className="space-y-3">
                    {/* YouTube URL with Auto-fetch */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] text-neutral-400">YouTube URL or ID</label>
                        <span className="text-[10px] text-neutral-500">Auto-fetches title, channel & live views</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={projectForm.youtubeUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setProjectForm({ ...projectForm, youtubeUrl: val });
                            if (val.includes('youtu') || val.length === 11) {
                              handleAutoFetchProject(val);
                            }
                          }}
                          onPaste={(e) => {
                            const pasted = e.clipboardData.getData('text');
                            if (pasted) {
                              handleAutoFetchProject(pasted);
                            }
                          }}
                          placeholder="https://youtu.be/... or video ID"
                          className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isFetchingProjectMeta}
                          onClick={() => handleAutoFetchProject()}
                          className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors border border-neutral-700 shrink-0"
                          title="Auto-fetch video details"
                        >
                          {isFetchingProjectMeta ? (
                            <>
                              <Loader2 size={13} className="animate-spin text-red-500" />
                              <span className="hidden sm:inline">Fetching...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={13} className="text-yellow-400" />
                              <span>Auto-Fetch</span>
                            </>
                          )}
                        </button>
                      </div>

                      {isFetchingProjectMeta && (
                        <p className="text-[11px] text-yellow-400 flex items-center gap-1.5 mt-1.5 animate-pulse">
                          <Loader2 size={12} className="animate-spin" />
                          <span>Fetching live YouTube data (Title, Channel, Views, Duration)...</span>
                        </p>
                      )}
                      {!isFetchingProjectMeta && projectMetaStatus && (
                        <p
                          className={`text-[11px] flex items-center gap-1.5 mt-1.5 ${
                            projectMetaStatus.type === 'success' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {projectMetaStatus.type === 'success' ? <Check size={12} /> : null}
                          <span>{projectMetaStatus.msg}</span>
                        </p>
                      )}
                    </div>

                    {/* Title */}
                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1">Project Title</label>
                      <input
                        type="text"
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        placeholder="Video / Case Title"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    {/* Channel & Category */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Channel / Client</label>
                        <input
                          type="text"
                          value={projectForm.channel}
                          onChange={(e) => setProjectForm({ ...projectForm, channel: e.target.value })}
                          placeholder="e.g. CBC Bodycam"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Category</label>
                        <select
                          value={projectForm.category}
                          onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value as ProjectCategory })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          {['Bodycam', 'Courtroom', 'True Crime', 'Tech', 'Podcast', 'Animation', 'Commercial'].map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Views & Duration */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Live Views</label>
                        <input
                          type="text"
                          value={projectForm.views}
                          onChange={(e) => setProjectForm({ ...projectForm, views: e.target.value })}
                          placeholder="e.g. 2.5M"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Duration</label>
                        <input
                          type="text"
                          value={projectForm.duration}
                          onChange={(e) => setProjectForm({ ...projectForm, duration: e.target.value })}
                          placeholder="e.g. 20:15"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1">Description / Case Summary</label>
                      <textarea
                        rows={3}
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                        placeholder="Brief summary of the case and post-production work done..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none resize-none"
                      />
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1">Tags (comma-separated)</label>
                      <input
                        type="text"
                        value={projectForm.tags}
                        onChange={(e) => setProjectForm({ ...projectForm, tags: e.target.value })}
                        placeholder="Bodycam, High Pursuit, 4K Remaster"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    {/* Buttons */}
                    <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
                      <button
                        onClick={() => {
                          setIsAddingProject(false);
                          setEditingProject(null);
                          setProjectMetaStatus(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-xs text-neutral-300"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          const ytId = extractYoutubeId(projectForm.youtubeUrl);
                          if (!ytId || !projectForm.title) {
                            alert('Please provide a valid YouTube link and project title.');
                            return;
                          }
                          const tagList = projectForm.tags
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean);

                          if (editingProject) {
                            updateProject(editingProject.id, {
                              title: projectForm.title,
                              category: projectForm.category,
                              channel: projectForm.channel,
                              youtubeId: ytId,
                              externalUrl: projectForm.youtubeUrl.startsWith('http')
                                ? projectForm.youtubeUrl
                                : `https://youtu.be/${ytId}`,
                              description: projectForm.description,
                              views: projectForm.views,
                              duration: projectForm.duration,
                              tags: tagList,
                              thumbnail: getYoutubeThumb(ytId),
                            });
                            showToast('Project updated successfully');
                          } else {
                            addProject({
                              title: projectForm.title,
                              category: projectForm.category,
                              channel: projectForm.channel,
                              youtubeId: ytId,
                              externalUrl: projectForm.youtubeUrl.startsWith('http')
                                ? projectForm.youtubeUrl
                                : `https://youtu.be/${ytId}`,
                              description: projectForm.description,
                              views: projectForm.views,
                              duration: projectForm.duration,
                              tags: tagList,
                              thumbnail: getYoutubeThumb(ytId),
                            });
                            showToast('Project added to portfolio');
                          }
                          setIsAddingProject(false);
                          setEditingProject(null);
                          setProjectMetaStatus(null);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
                      >
                        Save Project
                      </button>
                    </div>
                  </div>
                </div>
              </div>,
              modalTarget
            )}
          </div>
        )}

        {/* ── TAB 4: EMPLOYEE DIRECTORY (NEW) ──────────────────────────────── */}
        {activeTab === 'employees' && (
          <div className="space-y-6">
            {/* Header & Quick Onboarding Banner */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Users size={18} className="text-red-500" />
                  <h3 className="text-lg font-bold text-white">Studio Crew Directory & Onboarding</h3>
                </div>
                <p className="text-xs text-neutral-400 font-light max-w-xl">
                  Add and manage your studio team members, assign workspace roles & login PINs, verify KYC documents, and monitor payroll bank accounts.
                </p>
              </div>

              <button
                onClick={() => {
                  setEmployeeForm({
                    name: '',
                    email: '',
                    passcode: 'thm123',
                    role: 'Lead Documentary Editor',
                    department: 'Editorial & Finishing',
                    joinDate: new Date().toISOString().slice(0, 10),
                    status: 'Active',
                    phone: '',
                    address: '',
                    emergencyContact: '',
                    emergencyPhone: '',
                    notes: '',
                  });
                  setIsAddingEmployee(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold self-start sm:self-auto flex items-center gap-2 shadow-lg transition-all"
              >
                <UserPlus size={15} />
                <span>+ Onboard New Employee</span>
              </button>
            </div>

            {/* Employees Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.employees.map((emp) => (
                <div
                  key={emp.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white mb-0.5">{emp.name}</h4>
                        <span className="text-xs text-red-400 font-mono">{emp.role}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        emp.status === 'Active'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : emp.status === 'Onboarding'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}>
                        {emp.status}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-neutral-400 py-3 border-y border-neutral-800 font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500">Email:</span>
                        <span className="text-neutral-200">{emp.email}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500">Login PIN:</span>
                        <span className="text-neutral-200 font-bold">{emp.passcode}</span>
                      </div>
                      {emp.phone && (
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500">Phone:</span>
                          <span className="text-neutral-300">{emp.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500">Joined:</span>
                        <span className="text-neutral-300">{emp.joinDate}</span>
                      </div>
                    </div>

                    {/* Bank & Document Quick Badges */}
                    <div className="pt-2.5 pb-1 space-y-1.5 text-[11px] font-mono border-b border-neutral-800">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500 flex items-center gap-1">
                          <CreditCard size={11} className="text-neutral-400" /> Bank Credit:
                        </span>
                        {emp.bankDetails ? (
                          <span className="text-emerald-400 font-semibold truncate max-w-[140px]">
                            {emp.bankDetails.bankName} (••{emp.bankDetails.accountNumber.slice(-4)})
                          </span>
                        ) : (
                          <span className="text-amber-400">Not configured</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500 flex items-center gap-1">
                          <FileCheck size={11} className="text-neutral-400" /> KYC Documents:
                        </span>
                        <span className="text-neutral-300">
                          {emp.documents?.length || 0} Docs ({(emp.documents || []).filter(d => d.status === 'Verified').length} Verified)
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500 flex items-center gap-1">
                          <Clock size={11} className="text-neutral-400" /> Work Output:
                        </span>
                        <span className="text-red-400 font-semibold">
                          {(data.workLogs || []).filter(w => w.employeeId === emp.id).reduce((s, w) => s + (Number(w.hoursSpent) || 0), 0)} hrs logged
                        </span>
                      </div>
                    </div>

                    {emp.notes && (
                      <p className="text-[11px] text-neutral-500 mt-2.5 italic line-clamp-2">
                        "{emp.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-neutral-800">
                    <button
                      onClick={() => {
                        setInspectingEmployee(emp);
                        const initialNotes: { [id: string]: string } = {};
                        (emp.documents || []).forEach(d => {
                          initialNotes[d.id] = d.adminNotes || '';
                        });
                        setDocNotesState(initialNotes);
                        setCopiedPayroll(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="Inspect Bank Details, KYC & Work History"
                    >
                      <CreditCard size={12} />
                      <span>Profile & Bank</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingEmployee(emp);
                          setEmployeeForm({
                            name: emp.name,
                            email: emp.email,
                            passcode: emp.passcode,
                            role: emp.role,
                            department: emp.department || 'Editorial & Finishing',
                            joinDate: emp.joinDate,
                            status: emp.status,
                            phone: emp.phone || '',
                            address: emp.address || '',
                            emergencyContact: emp.emergencyContact || '',
                            emergencyPhone: emp.emergencyPhone || '',
                            notes: emp.notes || '',
                          });
                        }}
                        className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                        title="Edit Employee"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Remove employee ${emp.name}?`)) {
                            deleteEmployee(emp.id);
                            showToast('Employee removed');
                          }
                        }}
                        className="p-1.5 rounded bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400"
                        title="Delete Employee"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal: Add or Edit Employee */}
            {(isAddingEmployee || editingEmployee) && (
              <div className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-md w-full shadow-2xl relative">
                  <button
                    onClick={() => {
                      setIsAddingEmployee(false);
                      setEditingEmployee(null);
                    }}
                    className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>

                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <UserPlus size={16} className="text-red-500" />
                    <span>{editingEmployee ? 'Edit Crew Member Details' : 'Onboard New Studio Employee'}</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mb-4 font-light">
                    {editingEmployee ? 'Update employee credentials, role, and contact information.' : 'Create login credentials and system profile for a new editor or technician.'}
                  </p>

                  <div className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Full Legal Name *</label>
                        <input
                          type="text"
                          value={employeeForm.name}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                          placeholder="e.g. David Miller"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Work Email *</label>
                        <input
                          type="email"
                          value={employeeForm.email}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                          placeholder="david@thehighermotion.com"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Login PIN (Passcode) *</label>
                        <input
                          type="text"
                          value={employeeForm.passcode}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, passcode: e.target.value })}
                          placeholder="thm123"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Status</label>
                        <select
                          value={employeeForm.status}
                          onChange={(e) =>
                            setEmployeeForm({
                              ...employeeForm,
                              status: e.target.value as 'Active' | 'Onboarding' | 'Leave',
                            })
                          }
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                        >
                          <option value="Active">Active (Full Access)</option>
                          <option value="Onboarding">Onboarding</option>
                          <option value="Leave">On Leave</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Studio Role / Title *</label>
                        <input
                          type="text"
                          value={employeeForm.role}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                          placeholder="e.g. Lead Documentary Editor"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Department</label>
                        <select
                          value={employeeForm.department}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, department: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="Editorial & Finishing">Editorial & Finishing</option>
                          <option value="Motion & 3D Visuals">Motion & 3D Visuals</option>
                          <option value="Sound Engineering">Sound Engineering</option>
                          <option value="VFX & Compositing">VFX & Compositing</option>
                          <option value="Production & Management">Production & Management</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Phone Number</label>
                        <input
                          type="text"
                          value={employeeForm.phone}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Joining Date</label>
                        <input
                          type="date"
                          value={employeeForm.joinDate}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, joinDate: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Residential Address</label>
                      <input
                        type="text"
                        value={employeeForm.address}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, address: e.target.value })}
                        placeholder="Street, City, State"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Emergency Contact Person</label>
                        <input
                          type="text"
                          value={employeeForm.emergencyContact}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, emergencyContact: e.target.value })}
                          placeholder="Name & Relationship"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Emergency Contact Phone</label>
                        <input
                          type="text"
                          value={employeeForm.emergencyPhone}
                          onChange={(e) => setEmployeeForm({ ...employeeForm, emergencyPhone: e.target.value })}
                          placeholder="+91 98765 00000"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Assigned Projects / Special Instructions</label>
                      <textarea
                        rows={2}
                        value={employeeForm.notes}
                        onChange={(e) => setEmployeeForm({ ...employeeForm, notes: e.target.value })}
                        placeholder="e.g. Lead editor on CBC True Crime timelines, night shift rota..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl p-2.5 text-xs text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingEmployee(false);
                          setEditingEmployee(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-neutral-300 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!employeeForm.name.trim() || !employeeForm.email.trim()) {
                            alert('Please provide at least a full name and work email.');
                            return;
                          }
                          if (editingEmployee) {
                            updateEmployee(editingEmployee.id, employeeForm);
                            showToast(`Updated details for ${employeeForm.name}`);
                          } else {
                            addEmployee(employeeForm);
                            showToast(`New employee ${employeeForm.name} onboarded to system!`);
                          }
                          setIsAddingEmployee(false);
                          setEditingEmployee(null);
                        }}
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white shadow-md"
                      >
                        {editingEmployee ? 'Save Changes' : 'Onboard Employee'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Full Employee Profile, Salary Bank & KYC Inspection */}
            {inspectingEmployee && (
              <div className="fixed inset-0 z-[99999] bg-black/85 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
                  <button
                    onClick={() => setInspectingEmployee(null)}
                    className="absolute top-5 right-5 text-neutral-400 hover:text-white"
                  >
                    <X size={18} />
                  </button>

                  <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-neutral-800">
                    <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/40 text-red-500 flex items-center justify-center font-bold font-mono text-lg">
                      {inspectingEmployee.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-white">{inspectingEmployee.name}</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-950 text-red-400 border border-red-500/30">
                          {inspectingEmployee.role}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 font-mono">
                        {inspectingEmployee.email} • ID: {inspectingEmployee.id}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6 text-xs">
                    {/* 1. Contact & Emergency Details */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 font-bold mb-2 flex items-center gap-1.5">
                        <UserCheck size={14} className="text-red-500" />
                        <span>Crew Profile & Contact Info</span>
                      </h4>
                      <div className="bg-black/60 border border-neutral-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
                        <div>
                          <span className="text-neutral-500 block text-[10px]">Department:</span>
                          <span className="text-white">{inspectingEmployee.department || 'Editorial & Finishing'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px]">Phone Number:</span>
                          <span className="text-white">{inspectingEmployee.phone || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px]">Residential Address:</span>
                          <span className="text-neutral-300 font-sans">{inspectingEmployee.address || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px]">Emergency Contact:</span>
                          <span className="text-neutral-300 font-sans">
                            {inspectingEmployee.emergencyContact || 'None'} {inspectingEmployee.emergencyPhone ? `(${inspectingEmployee.emergencyPhone})` : ''}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px]">Passcode (PIN):</span>
                          <span className="text-red-400 font-bold">{inspectingEmployee.passcode}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block text-[10px]">Date of Joining:</span>
                          <span className="text-white">{inspectingEmployee.joinDate}</span>
                        </div>
                      </div>
                    </div>

                    {/* 2. Salary Credit Bank Details */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 font-bold flex items-center gap-1.5">
                          <CreditCard size={14} className="text-red-500" />
                          <span>Bank Account For Salary Credit</span>
                        </h4>

                        {inspectingEmployee.bankDetails && (
                          <button
                            onClick={() => {
                              const b = inspectingEmployee.bankDetails;
                              if (!b) return;
                              const text = `PAYROLL CREDIT DETAILS:\nEmployee: ${inspectingEmployee.name}\nAccount Holder: ${b.accountHolder}\nBank Name: ${b.bankName}\nAccount Number: ${b.accountNumber}\nIFSC Code: ${b.ifscCode}\nBranch: ${b.branchName}\nType: ${b.accountType}\nUPI ID: ${b.upiId || 'N/A'}`;
                              navigator.clipboard.writeText(text);
                              setCopiedPayroll(true);
                              setTimeout(() => setCopiedPayroll(false), 2500);
                              showToast('Payroll bank details copied to clipboard');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[10px] flex items-center gap-1 transition-colors"
                          >
                            {copiedPayroll ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                            <span>{copiedPayroll ? 'Copied!' : 'Copy For Payroll'}</span>
                          </button>
                        )}
                      </div>

                      {inspectingEmployee.bankDetails ? (
                        (() => {
                          const b = inspectingEmployee.bankDetails;
                          const effectiveQr =
                            b.qrCodeUrl ||
                            (b.upiId
                              ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(
                                  b.upiId
                                )}%26pn=${encodeURIComponent(b.accountHolder || inspectingEmployee.name)}%26cu=INR`
                              : undefined);

                          return (
                            <div className="bg-black/60 border border-neutral-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center font-mono">
                              {/* Left 2 cols: Bank Account details */}
                              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                  <span className="text-neutral-500 block text-[10px]">Account Holder Name:</span>
                                  <span className="text-white font-semibold">{b.accountHolder}</span>
                                </div>
                                <div>
                                  <span className="text-neutral-500 block text-[10px]">Bank Name:</span>
                                  <span className="text-white font-semibold">{b.bankName}</span>
                                </div>
                                <div>
                                  <span className="text-neutral-500 block text-[10px]">Bank Account Number:</span>
                                  <span className="text-red-400 font-bold tracking-wider">{b.accountNumber}</span>
                                </div>
                                <div>
                                  <span className="text-neutral-500 block text-[10px]">IFSC Code:</span>
                                  <span className="text-white font-bold">{b.ifscCode}</span>
                                </div>
                                <div>
                                  <span className="text-neutral-500 block text-[10px]">Branch:</span>
                                  <span className="text-neutral-300 font-sans">{b.branchName || 'Main Branch'}</span>
                                </div>
                                <div>
                                  <span className="text-neutral-500 block text-[10px]">Account Type:</span>
                                  <span className="text-neutral-300">{b.accountType}</span>
                                </div>
                                {b.upiId && (
                                  <div className="sm:col-span-2 pt-1 border-t border-neutral-800/80">
                                    <span className="text-neutral-500 block text-[10px]">UPI ID:</span>
                                    <span className="text-emerald-400 font-semibold">{b.upiId}</span>
                                  </div>
                                )}
                              </div>

                              {/* Right col: Payment QR Code */}
                              <div className="flex flex-col items-center justify-center p-3 bg-neutral-900 rounded-xl border border-neutral-800 text-center">
                                <span className="text-[10px] text-neutral-400 mb-2 flex items-center gap-1 font-semibold">
                                  <QrCode size={12} className="text-red-500" />
                                  <span>Payment QR Code</span>
                                </span>
                                {effectiveQr ? (
                                  <div className="p-2 bg-white rounded-lg shadow-md border border-neutral-700">
                                    <img
                                      src={effectiveQr}
                                      alt="Payment QR"
                                      className="w-24 h-24 object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="w-24 h-24 flex items-center justify-center bg-black/40 rounded-lg text-neutral-500 text-[10px]">
                                    No QR Image
                                  </div>
                                )}
                                <span className="text-[9px] text-neutral-400 mt-1.5 font-mono">Scan for UPI Credit</span>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="bg-black/40 border border-neutral-800 rounded-xl p-4 text-center text-neutral-400">
                          Employee has not configured salary bank details yet.
                        </div>
                      )}
                    </div>

                    {/* 3. KYC Documents Verification */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 font-bold mb-2 flex items-center gap-1.5">
                        <FileCheck size={14} className="text-red-500" />
                        <span>Uploaded Documents & Verification Status</span>
                      </h4>

                      {(!inspectingEmployee.documents || inspectingEmployee.documents.length === 0) ? (
                        <div className="bg-black/40 border border-neutral-800 rounded-xl p-4 text-center text-neutral-400">
                          No documents uploaded yet by this employee.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {inspectingEmployee.documents.map((doc) => (
                            <div
                              key={doc.id}
                              className="bg-black/60 border border-neutral-800 rounded-xl p-3.5 space-y-2.5"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-white text-xs">{doc.title}</span>
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-neutral-800 text-neutral-300">
                                      {doc.type}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-neutral-400 font-mono block">
                                    {doc.fileName} • {doc.fileSize} • Uploaded {doc.uploadDate}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <select
                                    value={doc.status}
                                    onChange={(e) => {
                                      const newStatus = e.target.value as DocumentStatus;
                                      const note = docNotesState[doc.id] ?? (doc.adminNotes || '');
                                      updateDocumentStatus(inspectingEmployee.id, doc.id, newStatus, note);
                                      // Update local view
                                      setInspectingEmployee({
                                        ...inspectingEmployee,
                                        documents: (inspectingEmployee.documents || []).map(d =>
                                          d.id === doc.id ? { ...d, status: newStatus } : d
                                        ),
                                      });
                                      showToast(`Document status changed to ${newStatus}`);
                                    }}
                                    className={`text-[10px] font-mono font-semibold px-2 py-1 rounded border focus:outline-none ${
                                      doc.status === 'Verified'
                                        ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                                        : doc.status === 'Pending Verification'
                                        ? 'bg-amber-950 text-amber-400 border-amber-800'
                                        : 'bg-rose-950 text-rose-400 border-rose-800'
                                    }`}
                                  >
                                    <option value="Verified">Verified</option>
                                    <option value="Pending Verification">Pending Verification</option>
                                    <option value="Action Required">Action Required</option>
                                  </select>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <input
                                  type="text"
                                  placeholder="Admin remark / feedback on this document..."
                                  value={docNotesState[doc.id] ?? (doc.adminNotes || '')}
                                  onChange={(e) => {
                                    setDocNotesState({
                                      ...docNotesState,
                                      [doc.id]: e.target.value,
                                    });
                                  }}
                                  className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1 text-[11px] text-neutral-200 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const note = docNotesState[doc.id] ?? (doc.adminNotes || '');
                                    updateDocumentStatus(inspectingEmployee.id, doc.id, doc.status, note);
                                    showToast('Document admin note saved');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-[10px] font-mono"
                                >
                                  Save Note
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 4. Work History Summary */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 font-bold mb-2 flex items-center gap-1.5">
                        <Clock size={14} className="text-red-500" />
                        <span>Work Done By {inspectingEmployee.name}</span>
                      </h4>
                      {(() => {
                        const logs = (data.workLogs || []).filter(w => w.employeeId === inspectingEmployee.id);
                        if (logs.length === 0) {
                          return (
                            <div className="bg-black/40 border border-neutral-800 rounded-xl p-3 text-center text-neutral-400">
                              No work entries logged yet.
                            </div>
                          );
                        }
                        return (
                          <div className="space-y-2">
                            {logs.map(l => (
                              <div key={l.id} className="bg-black/60 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-white text-xs">{l.projectTitle}</span>
                                    <span className="text-[10px] text-neutral-400 font-mono">({l.category} • {l.hoursSpent} hrs)</span>
                                  </div>
                                  <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-1">{l.taskDescription}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-semibold ${
                                  l.status === 'Approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                                }`}>
                                  {l.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-neutral-800 flex justify-end">
                    <button
                      onClick={() => setInspectingEmployee(null)}
                      className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold"
                    >
                      Close Profile
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB: STUDIO WORK TRACKER & MONITORING ──────────────────────────── */}
        {activeTab === 'worktracker' && (
          <div className="space-y-6">
            {/* Header & Stats */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock size={18} className="text-red-500" />
                  <span>Studio Work Tracker & Deliverables Monitoring</span>
                </h3>
                <p className="text-xs text-neutral-400 font-light mt-0.5">
                  Monitor daily hours, review editor output links, approve shots, and send revision feedback to the crew.
                </p>
              </div>
            </div>

            {/* KPI Cards Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Total Team Hours</span>
                <span className="text-2xl font-bold font-mono text-white">
                  {(data.workLogs || []).reduce((acc, curr) => acc + (Number(curr.hoursSpent) || 0), 0).toFixed(1)}{' '}
                  <span className="text-xs text-neutral-400 font-normal">hrs</span>
                </span>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Pending Review</span>
                <span className="text-2xl font-bold font-mono text-amber-400">
                  {(data.workLogs || []).filter(w => w.status === 'Submitted for Review').length}
                </span>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Approved Tasks</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  {(data.workLogs || []).filter(w => w.status === 'Approved').length}
                </span>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Revisions Requested</span>
                <span className="text-2xl font-bold font-mono text-rose-400">
                  {(data.workLogs || []).filter(w => w.status === 'Revisions Requested').length}
                </span>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-neutral-400 font-mono text-[11px]">Crew Member:</span>
                <select
                  value={workFilterEmp}
                  onChange={(e) => setWorkFilterEmp(e.target.value)}
                  className="bg-black border border-neutral-700 rounded-lg px-2.5 py-1 text-white focus:outline-none text-xs"
                >
                  <option value="All">All Crew Members</option>
                  {data.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-neutral-400 font-mono text-[11px]">Status:</span>
                <select
                  value={workFilterStatus}
                  onChange={(e) => setWorkFilterStatus(e.target.value)}
                  className="bg-black border border-neutral-700 rounded-lg px-2.5 py-1 text-white focus:outline-none text-xs"
                >
                  <option value="All">All Statuses</option>
                  <option value="Submitted for Review">Submitted for Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Revisions Requested">Revisions Requested</option>
                  <option value="In Progress">In Progress</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-neutral-400 font-mono text-[11px]">Category:</span>
                <select
                  value={workFilterCat}
                  onChange={(e) => setWorkFilterCat(e.target.value)}
                  className="bg-black border border-neutral-700 rounded-lg px-2.5 py-1 text-white focus:outline-none text-xs"
                >
                  <option value="All">All Crafts</option>
                  <option value="Editorial">Editorial</option>
                  <option value="Color Grading">Color Grading</option>
                  <option value="VFX / Comp">VFX / Comp</option>
                  <option value="Sound Design">Sound Design</option>
                  <option value="Motion Graphics">Motion Graphics</option>
                  <option value="3D / CGI">3D / CGI</option>
                  <option value="QC / Delivery">QC / Delivery</option>
                </select>
              </div>

              {(workFilterEmp !== 'All' || workFilterStatus !== 'All' || workFilterCat !== 'All') && (
                <button
                  onClick={() => {
                    setWorkFilterEmp('All');
                    setWorkFilterStatus('All');
                    setWorkFilterCat('All');
                  }}
                  className="text-red-400 hover:text-red-300 font-mono text-[11px] underline ml-auto"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Work Logs List */}
            {(() => {
              const filtered = (data.workLogs || []).filter((w) => {
                const matchEmp = workFilterEmp === 'All' || w.employeeId === workFilterEmp;
                const matchStatus = workFilterStatus === 'All' || w.status === workFilterStatus;
                const matchCat = workFilterCat === 'All' || w.category === workFilterCat;
                return matchEmp && matchStatus && matchCat;
              });

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-16 bg-neutral-900/50 rounded-2xl border border-neutral-800 text-neutral-400 text-xs">
                    No work entries match the selected filters.
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {filtered.map((log) => (
                    <div
                      key={log.id}
                      className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-5 transition-all"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2.5 flex-wrap mb-2">
                            <span className="font-bold text-white text-sm">{log.employeeName}</span>
                            <span className="text-neutral-500 text-xs">•</span>
                            <span className="font-semibold text-neutral-200 text-xs">{log.projectTitle}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-300">
                              {log.category}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-400">
                              {log.hoursSpent} hrs
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono text-neutral-400">
                              {log.date}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                              log.status === 'Approved'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : log.status === 'Submitted for Review'
                                ? 'bg-amber-950 text-amber-400 border border-amber-800'
                                : log.status === 'Revisions Requested'
                                ? 'bg-rose-950 text-rose-400 border border-rose-800'
                                : 'bg-blue-950 text-blue-400 border border-blue-800'
                            }`}>
                              {log.status}
                            </span>
                          </div>

                          <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-wrap">
                            {log.taskDescription}
                          </p>

                          {log.deliverableUrl && (
                            <div className="mt-2.5 flex items-center gap-2">
                              <span className="text-[11px] text-neutral-500 font-mono">Deliverable:</span>
                              <a
                                href={log.deliverableUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-red-400 hover:text-red-300 underline font-mono flex items-center gap-1 truncate max-w-md"
                              >
                                <span>{log.deliverableUrl}</span>
                                <ExternalLink size={11} />
                              </a>
                            </div>
                          )}

                          {log.adminFeedback && (
                            <div className="mt-3 bg-red-950/20 border border-red-500/30 rounded-xl p-3 text-xs">
                              <span className="text-[10px] font-mono text-red-400 block mb-0.5 font-bold uppercase">
                                Feedback Given to {log.employeeName}:
                              </span>
                              <p className="text-neutral-200 italic">{log.adminFeedback}</p>
                            </div>
                          )}
                        </div>

                        {/* Admin Action Controls */}
                        <div className="flex items-center gap-2 self-end lg:self-start shrink-0">
                          {log.status !== 'Approved' && (
                            <button
                              onClick={() => {
                                updateWorkLogStatus(log.id, 'Approved');
                                showToast(`Approved task by ${log.employeeName}`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-400 border border-emerald-800 text-xs font-medium flex items-center gap-1 transition-colors"
                            >
                              <Check size={12} />
                              <span>Approve</span>
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setFeedbackModalLog(log);
                              setFeedbackNote(log.adminFeedback || '');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium flex items-center gap-1 transition-colors"
                          >
                            <MessageSquare size={12} />
                            <span>{log.adminFeedback ? 'Edit Feedback' : 'Give Feedback'}</span>
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Delete work log "${log.projectTitle}"?`)) {
                                deleteWorkLog(log.id);
                                showToast('Work log deleted');
                              }
                            }}
                            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors"
                            title="Delete Log"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Modal: Admin Feedback & Revisions */}
            {feedbackModalLog && (
              <div className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-md w-full shadow-2xl relative">
                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <MessageSquare size={16} className="text-red-500" />
                    <span>Revision Feedback & Task Review</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mb-4 font-light">
                    For <span className="text-white font-semibold">{feedbackModalLog.employeeName}</span> on "{feedbackModalLog.projectTitle}"
                  </p>

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Update Status</label>
                      <select
                        defaultValue={feedbackModalLog.status}
                        id="feedback-status-select"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="Approved">Approved</option>
                        <option value="Revisions Requested">Revisions Requested</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Submitted for Review">Submitted for Review</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                        Revision Directive / Notes for Editor
                      </label>
                      <textarea
                        rows={4}
                        value={feedbackNote}
                        onChange={(e) => setFeedbackNote(e.target.value)}
                        placeholder="e.g. Color balance on bodycam scene 3 looks slightly high in reds. Please pull magenta down 10% and re-export..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                      <button
                        type="button"
                        onClick={() => setFeedbackModalLog(null)}
                        className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-white/70 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const select = document.getElementById('feedback-status-select') as HTMLSelectElement;
                          const newStatus = (select?.value as WorkStatus) || feedbackModalLog.status;
                          updateWorkLogStatus(feedbackModalLog.id, newStatus, feedbackNote);
                          setFeedbackModalLog(null);
                          showToast('Feedback and status updated for employee');
                        }}
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs text-white font-semibold"
                      >
                        Save & Send Feedback
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 5: PRODUCTION ASSETS (WITH EDITABLE SUBOPTIONS) ───────────── */}
        {activeTab === 'assets' && (
          <div className="space-y-6">
            {/* Header & Primary Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FolderOpen size={18} className="text-red-500" />
                  <span>Production Assets Management</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Manage studio LUTs, Premiere/AE templates, SFX libraries, and project stems with editable subcategories.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => {
                    setIsManagingAssetSubOptions(true);
                    setNewAssetSubOptionInput('');
                    setEditingAssetSubOption(null);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium border border-neutral-700 transition-colors"
                >
                  <Sliders size={13} className="text-red-400" />
                  <span>Manage Suboptions ({data.assetSubOptions?.length || 0})</span>
                </button>

                <button
                  onClick={() => {
                    setAssetForm({
                      title: '',
                      subOption: data.assetSubOptions?.[0] || 'LUTs & Color Profiles',
                      description: '',
                      url: 'https://drive.google.com',
                      fileType: '.CUBE / ZIP',
                      size: '50 MB',
                      version: 'v1.0',
                      newSubOptionInline: '',
                    });
                    setIsAddingAsset(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-md transition-all"
                >
                  <Plus size={14} />
                  <span>Add Production Asset</span>
                </button>
              </div>
            </div>

            {/* Suboptions Filter Pills & Search */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-neutral-900/60 p-2 rounded-xl border border-neutral-800">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-thin">
                <button
                  onClick={() => setAssetFilterSubOption('All')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    assetFilterSubOption === 'All'
                      ? 'bg-red-600 text-white font-semibold shadow'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  <span>All Assets</span>
                  <span className="text-[10px] opacity-75 font-mono">({(data.productionAssets || []).length})</span>
                </button>

                {(data.assetSubOptions || []).map((sub) => {
                  const count = (data.productionAssets || []).filter((a) => a.subOption === sub).length;
                  const active = assetFilterSubOption === sub;
                  return (
                    <button
                      key={sub}
                      onClick={() => setAssetFilterSubOption(sub)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                        active
                          ? 'bg-neutral-800 text-white font-semibold border border-red-500/50 shadow-sm'
                          : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
                      }`}
                    >
                      <span>{sub}</span>
                      <span className="text-[10px] font-mono text-neutral-500">({count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative shrink-0 md:w-64">
                <input
                  type="text"
                  placeholder="Search assets..."
                  value={assetSearch}
                  onChange={(e) => setAssetSearch(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-red-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Assets Grid */}
            {(() => {
              const filtered = (data.productionAssets || []).filter((item) => {
                const matchesSub = assetFilterSubOption === 'All' || item.subOption === assetFilterSubOption;
                const q = assetSearch.toLowerCase();
                const matchesSearch =
                  !q ||
                  item.title.toLowerCase().includes(q) ||
                  item.description.toLowerCase().includes(q) ||
                  (item.fileType && item.fileType.toLowerCase().includes(q)) ||
                  item.subOption.toLowerCase().includes(q);
                return matchesSub && matchesSearch;
              });

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-16 bg-neutral-900/40 rounded-xl border border-neutral-800 text-neutral-400 text-xs">
                    <FolderOpen size={32} className="mx-auto mb-2 opacity-30 text-neutral-500" />
                    <p>No production assets found matching this filter.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filtered.map((asset) => (
                    <div
                      key={asset.id}
                      className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-xl p-5 flex flex-col justify-between transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-red-950/60 text-red-300 border border-red-800/40">
                            {asset.subOption}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {asset.version && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-neutral-800 text-neutral-300">
                                {asset.version}
                              </span>
                            )}
                            {asset.fileType && (
                              <span className="text-[10px] font-mono text-neutral-400">
                                {asset.fileType}
                              </span>
                            )}
                          </div>
                        </div>

                        <h4 className="text-sm font-bold text-white mb-1.5 leading-snug">{asset.title}</h4>
                        <p className="text-xs text-neutral-400 mb-3 leading-relaxed line-clamp-3">{asset.description}</p>
                        
                        <a
                          href={asset.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-red-400 hover:underline flex items-center gap-1 truncate mb-2"
                        >
                          <ExternalLink size={11} className="shrink-0" />
                          <span className="truncate">{asset.url}</span>
                        </a>
                      </div>

                      <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-800/80">
                        <span className="text-[10px] text-neutral-500 font-mono">
                          {asset.size || asset.addedDate}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingAsset(asset);
                              setAssetForm({
                                title: asset.title,
                                subOption: asset.subOption,
                                description: asset.description,
                                url: asset.url,
                                fileType: asset.fileType || '',
                                size: asset.size || '',
                                version: asset.version || 'v1.0',
                                newSubOptionInline: '',
                              });
                            }}
                            className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
                            title="Edit Asset"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete "${asset.title}"?`)) {
                                deleteProductionAsset(asset.id);
                                showToast('Asset deleted');
                              }
                            }}
                            className="p-1.5 rounded bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors"
                            title="Delete Asset"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* ── MODAL: MANAGE ASSET SUBOPTIONS ── */}
            {isManagingAssetSubOptions && (
              <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
                  <button
                    onClick={() => {
                      setIsManagingAssetSubOptions(false);
                      setEditingAssetSubOption(null);
                    }}
                    className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>

                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <Sliders size={16} className="text-red-500" />
                    <span>Manage Asset Suboptions</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mb-5">
                    Add new categories, rename existing suboptions (automatically updates all linked assets), or remove unused ones.
                  </p>

                  {/* Add New Suboption Input */}
                  <div className="flex gap-2 mb-6">
                    <input
                      type="text"
                      placeholder="e.g. 3D Elements & Alpha Overlays"
                      value={newAssetSubOptionInput}
                      onChange={(e) => setNewAssetSubOptionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newAssetSubOptionInput.trim()) {
                          addAssetSubOption(newAssetSubOptionInput.trim());
                          showToast(`Suboption "${newAssetSubOptionInput.trim()}" created`);
                          setNewAssetSubOptionInput('');
                        }
                      }}
                      className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        if (newAssetSubOptionInput.trim()) {
                          addAssetSubOption(newAssetSubOptionInput.trim());
                          showToast(`Suboption "${newAssetSubOptionInput.trim()}" created`);
                          setNewAssetSubOptionInput('');
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus size={14} />
                      <span>Add Suboption</span>
                    </button>
                  </div>

                  {/* Suboptions List */}
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {(data.assetSubOptions || []).map((sub) => {
                      const count = (data.productionAssets || []).filter((a) => a.subOption === sub).length;
                      const isEditingThis = editingAssetSubOption?.oldName === sub;

                      return (
                        <div
                          key={sub}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-black/60 border border-neutral-800 gap-2"
                        >
                          {isEditingThis ? (
                            <div className="flex items-center gap-2 flex-1">
                              <input
                                type="text"
                                value={editingAssetSubOption.newName}
                                onChange={(e) =>
                                  setEditingAssetSubOption({
                                    ...editingAssetSubOption,
                                    newName: e.target.value,
                                  })
                                }
                                className="flex-1 bg-neutral-900 border border-red-500 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                                autoFocus
                              />
                              <button
                                onClick={() => {
                                  if (editingAssetSubOption.newName.trim()) {
                                    updateAssetSubOption(
                                      editingAssetSubOption.oldName,
                                      editingAssetSubOption.newName.trim()
                                    );
                                    showToast(
                                      `Updated suboption to "${editingAssetSubOption.newName.trim()}"`
                                    );
                                    setEditingAssetSubOption(null);
                                  }
                                }}
                                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingAssetSubOption(null)}
                                className="px-2 py-1 rounded bg-neutral-800 text-neutral-300 text-[11px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-xs font-semibold text-white truncate">{sub}</span>
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-400 shrink-0">
                                  {count} asset{count !== 1 ? 's' : ''}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() =>
                                    setEditingAssetSubOption({ oldName: sub, newName: sub })
                                  }
                                  className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white"
                                  title="Rename Suboption"
                                >
                                  <Edit2 size={13} />
                                </button>
                                <button
                                  onClick={() => {
                                    if (
                                      confirm(
                                        `Delete suboption "${sub}"? Linked assets will need to be recategorized.`
                                      )
                                    ) {
                                      deleteAssetSubOption(sub);
                                      showToast(`Suboption "${sub}" removed`);
                                    }
                                  }}
                                  className="p-1.5 rounded hover:bg-red-950 text-neutral-500 hover:text-red-400"
                                  title="Delete Suboption"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 pt-4 border-t border-neutral-800 flex justify-end">
                    <button
                      onClick={() => {
                        setIsManagingAssetSubOptions(false);
                        setEditingAssetSubOption(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs text-white"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── MODAL: ADD OR EDIT PRODUCTION ASSET ── */}
            {(isAddingAsset || editingAsset) && (
              <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
                  <button
                    onClick={() => {
                      setIsAddingAsset(false);
                      setEditingAsset(null);
                    }}
                    className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>

                  <h3 className="text-base font-bold text-white mb-4">
                    {editingAsset ? 'Edit Production Asset' : 'Add Production Asset'}
                  </h3>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Asset Title *</label>
                      <input
                        type="text"
                        value={assetForm.title}
                        onChange={(e) => setAssetForm({ ...assetForm, title: e.target.value })}
                        placeholder="e.g. True Crime Bodycam LUT Pack"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[11px] font-mono text-neutral-400">Suboption / Category *</label>
                        </div>
                        <select
                          value={assetForm.subOption}
                          onChange={(e) => setAssetForm({ ...assetForm, subOption: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          {(data.assetSubOptions || []).map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                          <option value="__NEW__">+ Create New Suboption...</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">Version</label>
                        <input
                          type="text"
                          value={assetForm.version}
                          onChange={(e) => setAssetForm({ ...assetForm, version: e.target.value })}
                          placeholder="e.g. v2.1"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {assetForm.subOption === '__NEW__' && (
                      <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                        <label className="block text-[11px] font-mono text-red-400 mb-1">New Suboption Name *</label>
                        <input
                          type="text"
                          placeholder="Enter new suboption name"
                          value={assetForm.newSubOptionInline}
                          onChange={(e) =>
                            setAssetForm({ ...assetForm, newSubOptionInline: e.target.value })
                          }
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">File Type</label>
                        <input
                          type="text"
                          value={assetForm.fileType}
                          onChange={(e) => setAssetForm({ ...assetForm, fileType: e.target.value })}
                          placeholder="e.g. .CUBE / ZIP, MOGRT"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">File Size</label>
                        <input
                          type="text"
                          value={assetForm.size}
                          onChange={(e) => setAssetForm({ ...assetForm, size: e.target.value })}
                          placeholder="e.g. 50 MB, 1.4 GB"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Access / Cloud URL *</label>
                      <input
                        type="url"
                        value={assetForm.url}
                        onChange={(e) => setAssetForm({ ...assetForm, url: e.target.value })}
                        placeholder="https://drive.google.com/..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Description</label>
                      <textarea
                        rows={3}
                        value={assetForm.description}
                        onChange={(e) => setAssetForm({ ...assetForm, description: e.target.value })}
                        placeholder="Usage notes, folder structure, or editing guidelines..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl p-3 text-xs text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
                      <button
                        onClick={() => {
                          setIsAddingAsset(false);
                          setEditingAsset(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-neutral-300 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (!assetForm.title.trim() || !assetForm.url.trim()) {
                            alert('Please provide title and access URL');
                            return;
                          }

                          let finalSubOption = assetForm.subOption;
                          if (assetForm.subOption === '__NEW__') {
                            if (!assetForm.newSubOptionInline.trim()) {
                              alert('Please provide a name for the new suboption');
                              return;
                            }
                            finalSubOption = assetForm.newSubOptionInline.trim();
                            addAssetSubOption(finalSubOption);
                          }

                          if (editingAsset) {
                            updateProductionAsset(editingAsset.id, {
                              title: assetForm.title,
                              subOption: finalSubOption,
                              description: assetForm.description,
                              url: assetForm.url,
                              fileType: assetForm.fileType,
                              size: assetForm.size,
                              version: assetForm.version,
                            });
                            showToast('Production asset updated');
                          } else {
                            addProductionAsset({
                              title: assetForm.title,
                              subOption: finalSubOption,
                              description: assetForm.description,
                              url: assetForm.url,
                              fileType: assetForm.fileType,
                              size: assetForm.size,
                              version: assetForm.version,
                              addedDate: new Date().toISOString().slice(0, 10),
                            });
                            showToast('Production asset added');
                          }

                          setIsAddingAsset(false);
                          setEditingAsset(null);
                        }}
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white shadow-md"
                      >
                        Save Asset
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 6: TRAINING MATERIALS (WITH EDITABLE SUBOPTIONS) ───────────── */}
        {activeTab === 'training' && (
          <div className="space-y-6">
            {/* Header & Primary Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <GraduationCap size={18} className="text-red-500" />
                  <span>Training Materials & SOPs</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Manage documentary pacing masterclasses, color/audio finishing SOPs, and ingest guidelines with editable subcategories.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => {
                    setIsManagingTrainingSubOptions(true);
                    setNewTrainingSubOptionInput('');
                    setEditingTrainingSubOption(null);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium border border-neutral-700 transition-colors"
                >
                  <Sliders size={13} className="text-red-400" />
                  <span>Manage Suboptions ({data.trainingSubOptions?.length || 0})</span>
                </button>

                <button
                  onClick={() => {
                    setTrainingForm({
                      title: '',
                      subOption: data.trainingSubOptions?.[0] || 'Retention & Pacing Strategy',
                      description: '',
                      url: 'https://notion.so',
                      videoUrl: '',
                      duration: '30 mins',
                      level: 'Intermediate',
                      instructor: 'Alex Vance (Lead Editor)',
                      fileType: 'VIDEO COURSE',
                      size: '100 MB',
                      newSubOptionInline: '',
                    });
                    setIsAddingTraining(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-md transition-all"
                >
                  <Plus size={14} />
                  <span>Add Training Material</span>
                </button>
              </div>
            </div>

            {/* Suboptions Filter Pills & Search */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-neutral-900/60 p-2 rounded-xl border border-neutral-800">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-thin">
                <button
                  onClick={() => setTrainingFilterSubOption('All')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    trainingFilterSubOption === 'All'
                      ? 'bg-red-600 text-white font-semibold shadow'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  <span>All Courses</span>
                  <span className="text-[10px] opacity-75 font-mono">({(data.trainingMaterials || []).length})</span>
                </button>

                {(data.trainingSubOptions || []).map((sub) => {
                  const count = (data.trainingMaterials || []).filter((t) => t.subOption === sub).length;
                  const active = trainingFilterSubOption === sub;
                  return (
                    <button
                      key={sub}
                      onClick={() => setTrainingFilterSubOption(sub)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                        active
                          ? 'bg-neutral-800 text-white font-semibold border border-red-500/50 shadow-sm'
                          : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
                      }`}
                    >
                      <span>{sub}</span>
                      <span className="text-[10px] font-mono text-neutral-500">({count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative shrink-0 md:w-64">
                <input
                  type="text"
                  placeholder="Search training..."
                  value={trainingSearch}
                  onChange={(e) => setTrainingSearch(e.target.value)}
                  className="w-full bg-black border border-neutral-800 focus:border-red-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Training Grid */}
            {(() => {
              const filtered = (data.trainingMaterials || []).filter((item) => {
                const matchesSub = trainingFilterSubOption === 'All' || item.subOption === trainingFilterSubOption;
                const q = trainingSearch.toLowerCase();
                const matchesSearch =
                  !q ||
                  item.title.toLowerCase().includes(q) ||
                  item.description.toLowerCase().includes(q) ||
                  (item.instructor && item.instructor.toLowerCase().includes(q)) ||
                  item.subOption.toLowerCase().includes(q);
                return matchesSub && matchesSearch;
              });

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-16 bg-neutral-900/40 rounded-xl border border-neutral-800 text-neutral-400 text-xs">
                    <GraduationCap size={32} className="mx-auto mb-2 opacity-30 text-neutral-500" />
                    <p>No training materials found matching this filter.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filtered.map((mat) => {
                    const getLevelBadgeClass = (lvl?: string) => {
                      switch (lvl) {
                        case 'Masterclass': return 'bg-amber-950/60 text-amber-300 border-amber-800/40';
                        case 'Advanced': return 'bg-purple-950/60 text-purple-300 border-purple-800/40';
                        case 'Intermediate': return 'bg-blue-950/60 text-blue-300 border-blue-800/40';
                        default: return 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40';
                      }
                    };

                    return (
                      <div
                        key={mat.id}
                        className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-xl p-5 flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-red-950/60 text-red-300 border border-red-800/40">
                              {mat.subOption}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {mat.level && (
                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-semibold border ${getLevelBadgeClass(mat.level)}`}>
                                  {mat.level}
                                </span>
                              )}
                              {mat.duration && (
                                <span className="flex items-center gap-1 text-[10px] font-mono text-neutral-400">
                                  <Clock size={10} />
                                  <span>{mat.duration}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <h4 className="text-sm font-bold text-white mb-1 leading-snug">{mat.title}</h4>
                          {mat.instructor && (
                            <p className="text-[11px] text-red-400 font-medium mb-2">
                              Mentor: {mat.instructor}
                            </p>
                          )}
                          <p className="text-xs text-neutral-400 mb-3 leading-relaxed line-clamp-3">{mat.description}</p>
                          
                          <a
                            href={mat.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-red-400 hover:underline flex items-center gap-1 truncate mb-2"
                          >
                            <ExternalLink size={11} className="shrink-0" />
                            <span className="truncate">{mat.url}</span>
                          </a>
                        </div>

                        <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-800/80">
                          <span className="text-[10px] text-neutral-500 font-mono">
                            {mat.fileType || 'INTERNAL SOP'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingTraining(mat);
                                setTrainingForm({
                                  title: mat.title,
                                  subOption: mat.subOption,
                                  description: mat.description,
                                  url: mat.url,
                                  videoUrl: mat.videoUrl || '',
                                  duration: mat.duration || '30 mins',
                                  level: mat.level || 'Intermediate',
                                  instructor: mat.instructor || '',
                                  fileType: mat.fileType || 'VIDEO COURSE',
                                  size: mat.size || '',
                                  newSubOptionInline: '',
                                });
                              }}
                              className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
                              title="Edit Training Material"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete "${mat.title}"?`)) {
                                deleteTrainingMaterial(mat.id);
                                showToast('Training material deleted');
                              }
                            }}
                            className="p-1.5 rounded bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors"
                            title="Delete Training Material"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* ── MODAL: MANAGE TRAINING SUBOPTIONS ── */}
          {isManagingTrainingSubOptions && (
            <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
                <button
                  onClick={() => {
                    setIsManagingTrainingSubOptions(false);
                    setEditingTrainingSubOption(null);
                  }}
                  className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                >
                  <X size={16} />
                </button>

                <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                  <Sliders size={16} className="text-red-500" />
                  <span>Manage Training Suboptions</span>
                </h3>
                <p className="text-xs text-neutral-400 mb-5">
                  Add custom training tracks, rename existing tracks (updates all courses under it), or remove obsolete modules.
                </p>

                {/* Add New Training Suboption Input */}
                <div className="flex gap-2 mb-6">
                  <input
                    type="text"
                    placeholder="e.g. Legal Compliance & Redaction"
                    value={newTrainingSubOptionInput}
                    onChange={(e) => setNewTrainingSubOptionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newTrainingSubOptionInput.trim()) {
                        addTrainingSubOption(newTrainingSubOptionInput.trim());
                        showToast(`Training suboption "${newTrainingSubOptionInput.trim()}" created`);
                        setNewTrainingSubOptionInput('');
                      }
                    }}
                    className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      if (newTrainingSubOptionInput.trim()) {
                        addTrainingSubOption(newTrainingSubOptionInput.trim());
                        showToast(`Training suboption "${newTrainingSubOptionInput.trim()}" created`);
                        setNewTrainingSubOptionInput('');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus size={14} />
                    <span>Add Suboption</span>
                  </button>
                </div>

                {/* Suboptions List */}
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {(data.trainingSubOptions || []).map((sub) => {
                    const count = (data.trainingMaterials || []).filter((t) => t.subOption === sub).length;
                    const isEditingThis = editingTrainingSubOption?.oldName === sub;

                    return (
                      <div
                        key={sub}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-black/60 border border-neutral-800 gap-2"
                      >
                        {isEditingThis ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              type="text"
                              value={editingTrainingSubOption.newName}
                              onChange={(e) =>
                                setEditingTrainingSubOption({
                                  ...editingTrainingSubOption,
                                  newName: e.target.value,
                                })
                              }
                              className="flex-1 bg-neutral-900 border border-red-500 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={() => {
                                if (editingTrainingSubOption.newName.trim()) {
                                  updateTrainingSubOption(
                                    editingTrainingSubOption.oldName,
                                    editingTrainingSubOption.newName.trim()
                                  );
                                  showToast(
                                    `Updated suboption to "${editingTrainingSubOption.newName.trim()}"`
                                  );
                                  setEditingTrainingSubOption(null);
                                }
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingTrainingSubOption(null)}
                              className="px-2 py-1 rounded bg-neutral-800 text-neutral-300 text-[11px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xs font-semibold text-white truncate">{sub}</span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-400 shrink-0">
                                {count} course{count !== 1 ? 's' : ''}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() =>
                                  setEditingTrainingSubOption({ oldName: sub, newName: sub })
                                }
                                className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white"
                                title="Rename Suboption"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => {
                                  if (
                                    confirm(
                                      `Delete suboption "${sub}"? Linked training modules will need to be recategorized.`
                                    )
                                  ) {
                                    deleteTrainingSubOption(sub);
                                    showToast(`Suboption "${sub}" removed`);
                                  }
                                }}
                                className="p-1.5 rounded hover:bg-red-950 text-neutral-500 hover:text-red-400"
                                title="Delete Suboption"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-neutral-800 flex justify-end">
                  <button
                    onClick={() => {
                      setIsManagingTrainingSubOptions(false);
                      setEditingTrainingSubOption(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs text-white"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── MODAL: ADD OR EDIT TRAINING MATERIAL ── */}
          {(isAddingTraining || editingTraining) && (
            <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
                <button
                  onClick={() => {
                    setIsAddingTraining(false);
                    setEditingTraining(null);
                  }}
                  className="absolute top-4 right-4 text-neutral-400 hover:text-white"
                >
                  <X size={16} />
                </button>

                <h3 className="text-base font-bold text-white mb-4">
                  {editingTraining ? 'Edit Training Material' : 'Add Training Material'}
                </h3>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">Module Title *</label>
                    <input
                      type="text"
                      value={trainingForm.title}
                      onChange={(e) => setTrainingForm({ ...trainingForm, title: e.target.value })}
                      placeholder="e.g. Masterclass: Bodycam Tension & Narrative Pacing"
                      className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Suboption / Track *</label>
                      <select
                        value={trainingForm.subOption}
                        onChange={(e) => setTrainingForm({ ...trainingForm, subOption: e.target.value })}
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        {(data.trainingSubOptions || []).map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                        <option value="__NEW__">+ Create New Suboption...</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Difficulty Level</label>
                      <select
                        value={trainingForm.level}
                        onChange={(e) =>
                          setTrainingForm({
                            ...trainingForm,
                            level: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' | 'Masterclass',
                          })
                        }
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Masterclass">Masterclass</option>
                      </select>
                    </div>
                  </div>

                  {trainingForm.subOption === '__NEW__' && (
                    <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                      <label className="block text-[11px] font-mono text-red-400 mb-1">New Suboption Name *</label>
                      <input
                        type="text"
                        placeholder="Enter new training suboption"
                        value={trainingForm.newSubOptionInline}
                        onChange={(e) =>
                          setTrainingForm({ ...trainingForm, newSubOptionInline: e.target.value })
                        }
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Estimated Duration</label>
                      <input
                        type="text"
                        value={trainingForm.duration}
                        onChange={(e) => setTrainingForm({ ...trainingForm, duration: e.target.value })}
                        placeholder="e.g. 45 mins, 2 hours"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Instructor / Lead</label>
                      <input
                        type="text"
                        value={trainingForm.instructor}
                        onChange={(e) => setTrainingForm({ ...trainingForm, instructor: e.target.value })}
                        placeholder="e.g. Alex Vance (Lead Editor)"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Doc / Guide URL *</label>
                      <input
                        type="url"
                        value={trainingForm.url}
                        onChange={(e) => setTrainingForm({ ...trainingForm, url: e.target.value })}
                        placeholder="https://notion.so/..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Video Stream URL (Optional)</label>
                      <input
                        type="url"
                        value={trainingForm.videoUrl}
                        onChange={(e) => setTrainingForm({ ...trainingForm, videoUrl: e.target.value })}
                        placeholder="https://vimeo.com/... or Loom"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">Summary / Learning Objectives</label>
                    <textarea
                      rows={3}
                      value={trainingForm.description}
                      onChange={(e) => setTrainingForm({ ...trainingForm, description: e.target.value })}
                      placeholder="Outline topics covered and expected editorial standard..."
                      className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl p-3 text-xs text-white focus:outline-none resize-none"
                    />
                  </div>

                  <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
                    <button
                      onClick={() => {
                        setIsAddingTraining(false);
                        setEditingTraining(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-neutral-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        if (!trainingForm.title.trim() || !trainingForm.url.trim()) {
                          alert('Please provide course title and access URL');
                          return;
                        }

                        let finalSubOption = trainingForm.subOption;
                        if (trainingForm.subOption === '__NEW__') {
                          if (!trainingForm.newSubOptionInline.trim()) {
                            alert('Please provide a name for the new suboption');
                            return;
                          }
                          finalSubOption = trainingForm.newSubOptionInline.trim();
                          addTrainingSubOption(finalSubOption);
                        }

                        if (editingTraining) {
                          updateTrainingMaterial(editingTraining.id, {
                            title: trainingForm.title,
                            subOption: finalSubOption,
                            description: trainingForm.description,
                            url: trainingForm.url,
                            videoUrl: trainingForm.videoUrl,
                            duration: trainingForm.duration,
                            level: trainingForm.level,
                            instructor: trainingForm.instructor,
                            fileType: trainingForm.fileType,
                            size: trainingForm.size,
                          });
                          showToast('Training material updated');
                        } else {
                          addTrainingMaterial({
                            title: trainingForm.title,
                            subOption: finalSubOption,
                            description: trainingForm.description,
                            url: trainingForm.url,
                            videoUrl: trainingForm.videoUrl,
                            duration: trainingForm.duration,
                            level: trainingForm.level,
                            instructor: trainingForm.instructor,
                            fileType: trainingForm.fileType,
                            size: trainingForm.size,
                            addedDate: new Date().toISOString().slice(0, 10),
                          });
                          showToast('Training material published');
                        }

                        setIsAddingTraining(false);
                        setEditingTraining(null);
                      }}
                      className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white shadow-md"
                    >
                      Save Course
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

        {/* ── TAB 6: STATS & PASSCODE SETTINGS ──────────────────────────────── */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
              <h3 className="text-base font-bold text-white mb-2">Homepage Counter Statistics</h3>
              <p className="text-xs text-neutral-400 mb-4">Numbers driving the animated counters on the homepage.</p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Projects Completed</label>
                  <input
                    type="number"
                    value={data.stats.projectsCount}
                    onChange={(e) => updateStats({ projectsCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1">Active Clients</label>
                  <input
                    type="number"
                    value={data.stats.clientsCount}
                    onChange={(e) => updateStats({ clientsCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
              <h3 className="text-base font-bold text-white mb-2">Change Admin Passcode</h3>
              <p className="text-xs text-neutral-400 mb-4">Secret code required to enter this admin panel.</p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = e.currentTarget.elements.namedItem('newPass') as HTMLInputElement;
                  if (target && target.value.trim().length >= 4) {
                    changeAdminPasscode(target.value);
                    target.value = '';
                    showToast('Admin passcode updated');
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="password"
                  name="newPass"
                  placeholder="New passcode (min 4 characters)"
                  className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
                >
                  Update
                </button>
              </form>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-yellow-400" />
                <h3 className="text-base font-bold text-white">YouTube Data API Key (Optional)</h3>
              </div>
              <p className="text-xs text-neutral-400 mb-3">
                YouTube title, channel name & live views are auto-fetched automatically. Adding a custom Google YouTube Data API v3 key allows direct real-time view counts in all environments.
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={youtubeApiKey}
                  onChange={(e) => setYoutubeApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="flex-1 bg-black border border-neutral-700 focus:border-red-500 rounded-lg px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.setItem('thm_youtube_api_key', youtubeApiKey.trim());
                      showToast('YouTube API Key saved');
                    } catch {
                      showToast('Could not save API key');
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white border border-neutral-700"
                >
                  Save Key
                </button>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Reset to Defaults</h4>
                <p className="text-xs text-neutral-500">Restore default demo content.</p>
              </div>

              <button
                onClick={() => {
                  if (confirm('Reset site content to default factory values?')) {
                    resetToDefaults();
                    showToast('Reset to defaults');
                  }
                }}
                className="px-3.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 border border-neutral-700 text-xs transition-colors"
              >
                Reset Content
              </button>
            </div>
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Admin;
