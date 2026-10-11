import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  Folder,
  Download,
  ExternalLink,
  BookOpen,
  Layers,
  FileVideo,
  LogOut,
  Search,
  CheckCircle,
  Clock,
  Sparkles,
  User,
  Shield,
  CreditCard,
  FileText,
  Upload,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Building,
  Calendar,
  Phone,
  MapPin,
  HeartHandshake,
  Copy,
  Briefcase,
  FileCheck,
  Eye,
  EyeOff,
  QrCode,
  GraduationCap,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import {
  Employee,
  ResourceCategory,
  BankDetails,
  DocumentType,
  WorkCategory,
  WorkStatus,
  ProductionAsset,
  TrainingMaterial,
} from '../types/siteData';
import { DEFAULT_EMPLOYEES } from '../data/defaultData';

interface EmployeePortalProps {
  onPageChange: (page: 'home' | 'works' | 'services' | 'about' | 'contact' | 'careers' | 'admin' | 'employee') => void;
}

type PortalSection = 'profile' | 'tracker' | 'assets' | 'training';

export const EmployeePortal: React.FC<EmployeePortalProps> = ({ onPageChange }) => {
  const {
    data,
    currentEmployee,
    employeeLogin,
    employeeLogout,
    updateEmployee,
    updateBankDetails,
    addDocument,
    deleteDocument,
    addWorkLog,
    deleteWorkLog,
  } = useSiteData();

  // Login form state
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [loginError, setLoginError] = useState(false);

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<PortalSection>('profile');

  // Production Assets filtering & search
  const [assetSubOptionFilter, setAssetSubOptionFilter] = useState<string>('All');
  const [assetSearchQuery, setAssetSearchQuery] = useState('');

  // Training Materials filtering & search
  const [trainingSubOptionFilter, setTrainingSubOptionFilter] = useState<string>('All');
  const [trainingSearchQuery, setTrainingSearchQuery] = useState('');

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ── Profile editing state ──
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    role: '',
    department: '',
    phone: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
  });

  // ── Bank details editing state ──
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [showMaskedAccount, setShowMaskedAccount] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [bankForm, setBankForm] = useState<BankDetails>({
    accountHolder: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    branchName: '',
    accountType: 'Savings',
    upiId: '',
    qrCodeUrl: '',
  });

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    showToast(`Copied ${fieldName} to clipboard`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleQrImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image file too large. Please upload an image under 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const result = uploadEvent.target?.result as string;
        setBankForm((prev) => ({ ...prev, qrCodeUrl: result }));
        showToast('Payment QR code image uploaded!');
      };
      reader.readAsDataURL(file);
    }
  };

  const generateQrFromUpi = () => {
    if (!bankForm.upiId) {
      showToast('Please enter your UPI ID first');
      return;
    }
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(
      bankForm.upiId
    )}%26pn=${encodeURIComponent(bankForm.accountHolder || currentEmployee?.name || 'THM Crew')}%26cu=INR`;
    setBankForm((prev) => ({ ...prev, qrCodeUrl: url }));
    showToast('Generated QR code for UPI ID!');
  };

  // ── Document upload modal state ──
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docForm, setDocForm] = useState({
    title: '',
    type: 'ID Proof' as DocumentType,
    fileName: '',
    fileSize: '1.8 MB',
    fileUrl: '#',
  });

  // ── Work log modal state ──
  const [isLoggingWork, setIsLoggingWork] = useState(false);
  const [workForm, setWorkForm] = useState({
    projectTitle: '',
    taskDescription: '',
    category: 'Editorial' as WorkCategory,
    hoursSpent: 4,
    date: new Date().toISOString().slice(0, 10),
    deliverableUrl: '',
    status: 'Submitted for Review' as WorkStatus,
  });

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (employeeLogin(email, passcode)) {
      setLoginError(false);
      setEmail('');
      setPasscode('');
      showToast('Welcome to Crew Workspace');
    } else {
      setLoginError(true);
    }
  };

  // Quick Demo Login Helper
  const handleQuickLogin = (demoEmail: string, demoPass?: string) => {
    const pass = demoPass || 'thm123';
    setEmail(demoEmail);
    setPasscode(pass);
    const success = employeeLogin(demoEmail, pass);
    if (success) {
      setLoginError(false);
      showToast('Logged into Crew Workspace');
    } else {
      setLoginError(true);
    }
  };

  // Sync profile form when currentEmployee changes
  const initProfileForm = () => {
    if (!currentEmployee) return;
    setProfileForm({
      name: currentEmployee.name || '',
      role: currentEmployee.role || '',
      department: currentEmployee.department || 'Editorial & Finishing',
      phone: currentEmployee.phone || '',
      address: currentEmployee.address || '',
      emergencyContact: currentEmployee.emergencyContact || '',
      emergencyPhone: currentEmployee.emergencyPhone || '',
    });
    setIsEditingProfile(true);
  };

  // Sync bank form
  const initBankForm = () => {
    if (!currentEmployee) return;
    const b = currentEmployee.bankDetails || {
      accountHolder: currentEmployee.name || '',
      bankName: 'HDFC Bank',
      accountNumber: '',
      ifscCode: '',
      branchName: '',
      accountType: 'Savings',
      upiId: '',
      qrCodeUrl: '',
    };
    setBankForm({
      ...b,
      qrCodeUrl:
        b.qrCodeUrl ||
        (b.upiId
          ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(
              b.upiId
            )}%26pn=${encodeURIComponent(b.accountHolder || currentEmployee.name)}%26cu=INR`
          : ''),
    });
    setIsEditingBank(true);
  };

  // Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee) return;
    updateEmployee(currentEmployee.id, profileForm);
    setIsEditingProfile(false);
    showToast('Personal profile updated successfully');
  };

  // Save Bank Details
  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee) return;
    updateBankDetails(currentEmployee.id, bankForm);
    setIsEditingBank(false);
    showToast('Bank details saved for salary credit');
  };

  // Upload Document
  const handleUploadDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee || !docForm.title || !docForm.fileName) return;
    addDocument(currentEmployee.id, {
      title: docForm.title,
      type: docForm.type,
      fileName: docForm.fileName,
      fileSize: docForm.fileSize || '1.5 MB',
      fileUrl: docForm.fileUrl || '#',
      uploadDate: new Date().toISOString().slice(0, 10),
      status: 'Pending Verification',
      adminNotes: 'Submitted for administrative verification.',
    });
    setIsUploadingDoc(false);
    setDocForm({
      title: '',
      type: 'ID Proof',
      fileName: '',
      fileSize: '1.8 MB',
      fileUrl: '#',
    });
    showToast('Document uploaded for admin review');
  };

  // Handle Work Log Submit
  const handleAddWorkLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee || !workForm.projectTitle || !workForm.taskDescription) return;
    addWorkLog({
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name,
      projectTitle: workForm.projectTitle,
      taskDescription: workForm.taskDescription,
      category: workForm.category,
      hoursSpent: Number(workForm.hoursSpent) || 1,
      date: workForm.date,
      deliverableUrl: workForm.deliverableUrl,
      status: workForm.status,
      adminFeedback: '',
    });
    setIsLoggingWork(false);
    setWorkForm({
      projectTitle: '',
      taskDescription: '',
      category: 'Editorial',
      hoursSpent: 4,
      date: new Date().toISOString().slice(0, 10),
      deliverableUrl: '',
      status: 'Submitted for Review',
    });
    showToast('Work entry logged successfully');
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. LOGIN SCREEN (AUTHENTICATION)
  // ─────────────────────────────────────────────────────────────────────────────
  if (!currentEmployee) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center bg-black relative">
        <div className="relative w-full max-w-md bg-neutral-900/95 border border-neutral-800 rounded-2xl p-8 backdrop-blur-xl shadow-2xl text-center">
          <div className="w-14 h-14 rounded-full bg-red-600/10 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto mb-5">
            <Lock size={24} />
          </div>

          <h2 className="futuristic-heading text-2xl text-white mb-2">
            CREW <span className="text-red-500">WORKSPACE</span>
          </h2>
          <p className="text-xs text-white/60 mb-6 font-light">
            Sign in to access your crew profile, salary credit bank details, work tracker, and production asset hub.
          </p>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-[11px] font-mono text-white/70 mb-1 uppercase">
                Work Email or Crew Name
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setLoginError(false);
                }}
                placeholder="e.g. alex@thehighermotion.com or Alex"
                className="w-full bg-black/80 border border-neutral-700 focus:border-red-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors"
                autoFocus
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-mono text-white/70 uppercase">
                  Access Passcode (PIN)
                </label>
                <span className="text-[10px] font-mono text-neutral-500">Default PIN: thm123</span>
              </div>
              <div className="relative">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setLoginError(false);
                  }}
                  placeholder="Enter PIN (e.g. thm123)"
                  className="w-full bg-black/80 border border-neutral-700 focus:border-red-500 rounded-xl px-4 py-2.5 pr-10 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
                >
                  {showPasscode ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-xs text-red-300">
                <p className="font-semibold mb-0.5">Login Failed</p>
                <p className="text-[11px] text-red-400">
                  Please verify your credentials or click any demo member below to log in immediately.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 mt-2"
            >
              <Unlock size={14} />
              <span>Enter Workspace</span>
            </button>
          </form>

          {/* Quick Demo Access Bar */}
          <div className="mt-6 pt-5 border-t border-neutral-800 text-left">
            <span className="text-[10px] uppercase font-mono text-white/50 block mb-2 font-medium">
              Quick One-Click Test Login:
            </span>
            <div className="flex flex-col gap-2">
              {((data.employees && data.employees.length > 0) ? data.employees : DEFAULT_EMPLOYEES).slice(0, 3).map((emp: Employee) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => handleQuickLogin(emp.email, emp.passcode || 'thm123')}
                  className="w-full text-left p-2.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-800 text-xs text-white hover:border-red-500/50 flex items-center justify-between transition-all border border-neutral-700/60 shadow-sm group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-600 to-red-950 text-white border border-red-500/40 flex items-center justify-center font-bold text-xs shrink-0">
                      {emp.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate text-xs group-hover:text-red-400 transition-colors">
                        {emp.name}
                      </p>
                      <p className="text-[10px] text-neutral-400 font-mono truncate">{emp.role}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2 py-1 rounded bg-black/80 text-emerald-400 border border-emerald-500/30 font-mono text-[10px] font-semibold group-hover:bg-red-600 group-hover:text-white group-hover:border-red-600 transition-all">
                      Login →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => onPageChange('home')}
              className="text-xs text-white/40 hover:text-white transition-colors underline"
            >
              ← Back to Main Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. LOGGED-IN EMPLOYEE WORKSPACE
  // ─────────────────────────────────────────────────────────────────────────────

  // Filtered work logs for this employee
  const myWorkLogs = (data.workLogs || []).filter(
    (log) => log.employeeId === currentEmployee.id
  );

  const totalHours = myWorkLogs.reduce((acc, curr) => acc + (Number(curr.hoursSpent) || 0), 0);
  const approvedTasks = myWorkLogs.filter((l) => l.status === 'Approved').length;
  const underReviewTasks = myWorkLogs.filter((l) => l.status === 'Submitted for Review').length;



  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-8 bg-black text-white relative">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[99999] bg-red-600 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-bounce">
          <CheckCircle size={15} />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* ── LEFT DASHBOARD PANEL (SIDEBAR) ── */}
          <aside className="w-full lg:w-72 shrink-0 bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 sm:p-5 backdrop-blur-xl lg:sticky lg:top-24 space-y-6">
            {/* Crew Member Identity */}
            <div className="pb-4 border-b border-neutral-800">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                  CREW WORKSPACE
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-600 to-red-950 border border-red-500/50 text-white flex items-center justify-center font-bold font-mono text-lg shadow-md shrink-0">
                  {currentEmployee.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-white truncate">{currentEmployee.name}</h2>
                  <p className="text-[11px] text-red-400 font-medium truncate">{currentEmployee.role}</p>
                  <p className="text-[10px] text-neutral-400 font-mono truncate">{currentEmployee.department || 'Editorial'}</p>
                </div>
              </div>
            </div>

            {/* Quick Action: Log Today's Work */}
            <button
              onClick={() => {
                setActiveTab('tracker');
                setWorkForm({
                  projectTitle: '',
                  taskDescription: '',
                  category: 'Editorial',
                  hoursSpent: 4,
                  date: new Date().toISOString().slice(0, 10),
                  deliverableUrl: '',
                  status: 'Submitted for Review',
                });
                setIsLoggingWork(true);
              }}
              className="w-full py-2.5 px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2 group"
            >
              <Plus size={15} />
              <span>+ Log Today's Work</span>
            </button>

            {/* Navigation Tabs */}
            <nav className="space-y-1">
              <span className="text-[10px] uppercase font-mono text-neutral-500 px-2 block mb-1">Navigation</span>
              {[
                {
                  id: 'profile',
                  label: 'Profile & Salary Bank',
                  icon: User,
                  count: (currentEmployee.documents || []).length > 0 ? `${(currentEmployee.documents || []).length} Docs` : undefined,
                },
                {
                  id: 'tracker',
                  label: 'Daily Work Tracker',
                  icon: Clock,
                  count: myWorkLogs.length,
                },
                {
                  id: 'assets',
                  label: 'Production Assets',
                  icon: Folder,
                  count: (data.productionAssets || []).length,
                },
                {
                  id: 'training',
                  label: 'Training Materials',
                  icon: GraduationCap,
                  count: (data.trainingMaterials || []).length,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as PortalSection)}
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

            {/* Quick KPI Stats Summary in Sidebar */}
            <div className="p-3 bg-neutral-950/60 rounded-xl border border-neutral-800/80 space-y-2">
              <span className="text-[10px] uppercase font-mono text-neutral-400 block font-semibold">Activity Summary</span>
              <div className="grid grid-cols-3 gap-1 text-center">
                <div className="bg-neutral-900/80 p-1.5 rounded-lg border border-neutral-800">
                  <div className="text-xs font-bold text-white">{totalHours.toFixed(1)}h</div>
                  <div className="text-[9px] text-neutral-400 font-mono">Logged</div>
                </div>
                <div className="bg-neutral-900/80 p-1.5 rounded-lg border border-neutral-800">
                  <div className="text-xs font-bold text-emerald-400">{approvedTasks}</div>
                  <div className="text-[9px] text-neutral-400 font-mono">Approved</div>
                </div>
                <div className="bg-neutral-900/80 p-1.5 rounded-lg border border-neutral-800">
                  <div className="text-xs font-bold text-amber-400">{underReviewTasks}</div>
                  <div className="text-[9px] text-neutral-400 font-mono">Review</div>
                </div>
              </div>
            </div>

            {/* Studio Navigation & Sign Out */}
            <div className="pt-4 border-t border-neutral-800 space-y-1.5">
              <span className="text-[10px] uppercase font-mono text-neutral-500 px-2 block mb-1">Quick Links</span>
              <button
                onClick={() => onPageChange('admin')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/60 transition-colors"
              >
                <span>Admin Studio Dashboard</span>
                <ExternalLink size={12} className="opacity-50" />
              </button>
              <button
                onClick={() => onPageChange('home')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/60 transition-colors"
              >
                <span>View Public Site</span>
                <ExternalLink size={12} className="opacity-50" />
              </button>
              <button
                onClick={employeeLogout}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors font-medium"
              >
                <div className="flex items-center gap-2">
                  <LogOut size={13} />
                  <span>Sign Out</span>
                </div>
              </button>
            </div>
          </aside>

          {/* ── MAIN CONTENT WORKSPACE ── */}
          <main className="flex-1 min-w-0 w-full space-y-6">

        {/* ─────────────────────────────────────────────────────────────────────────────
            TAB 1: MY PROFILE, BANK DETAILS & KYC DOCUMENTS
        ───────────────────────────────────────────────────────────────────────────── */}
        {activeTab === 'profile' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Personal & Contact Profile */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <User size={15} className="text-red-500" />
                      <span>Personal Information</span>
                    </h3>
                    {!isEditingProfile && (
                      <button
                        onClick={initProfileForm}
                        className="text-xs text-red-400 hover:text-red-300 font-mono hover:underline"
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  {isEditingProfile ? (
                    <form onSubmit={handleSaveProfile} className="space-y-3">
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Role Title</label>
                        <input
                          type="text"
                          value={profileForm.role}
                          onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Department</label>
                        <input
                          type="text"
                          value={profileForm.department}
                          onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Phone Number</label>
                        <input
                          type="text"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-neutral-400 mb-1">Residential Address</label>
                        <textarea
                          rows={2}
                          value={profileForm.address}
                          onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                          placeholder="Your residential address"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div className="pt-2 border-t border-neutral-800">
                        <label className="block text-[11px] text-neutral-400 mb-1">Emergency Contact & Phone</label>
                        <input
                          type="text"
                          value={profileForm.emergencyContact}
                          onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                          placeholder="Contact Name & Relation"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none mb-2"
                        />
                        <input
                          type="text"
                          value={profileForm.emergencyPhone}
                          onChange={(e) => setProfileForm({ ...profileForm, emergencyPhone: e.target.value })}
                          placeholder="Emergency Phone Number"
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="flex-1 py-1.5 rounded-lg bg-neutral-800 text-xs text-white/70 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs text-white font-medium"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-neutral-500 text-[11px] block font-mono">Department</span>
                        <span className="text-white font-medium">{currentEmployee.department || 'Editorial & Finishing'}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[11px] block font-mono">Phone</span>
                        <span className="text-white font-mono">{currentEmployee.phone || 'Not specified'}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[11px] block font-mono">Address</span>
                        <span className="text-neutral-300">{currentEmployee.address || 'Not specified'}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[11px] block font-mono">Emergency Contact</span>
                        <span className="text-neutral-300">
                          {currentEmployee.emergencyContact || 'None provided'} {currentEmployee.emergencyPhone ? `(${currentEmployee.emergencyPhone})` : ''}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-neutral-800">
                        <span className="text-neutral-500 text-[11px] block font-mono">Join Date</span>
                        <span className="text-neutral-300 font-mono">{currentEmployee.joinDate}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Studio Credentials Box */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 text-xs text-neutral-400">
                  <div className="flex items-center gap-2 text-white font-semibold mb-2">
                    <Shield size={14} className="text-emerald-500" />
                    <span>Crew Security Status</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed mb-3">
                    Your profile is active on The Higher Motion Studio Cloud. Login credentials and confidential raw footage access are governed by studio NDA.
                  </p>
                  <div className="bg-black/60 rounded-xl p-3 border border-neutral-800 font-mono text-[11px] text-neutral-300 flex items-center justify-between">
                    <span>Crew Passcode PIN:</span>
                    <span className="text-red-400 font-bold">{currentEmployee.passcode}</span>
                  </div>
                </div>
              </div>

              {/* Center & Right Column: Salary Credit Bank Details & KYC Documents */}
              <div className="lg:col-span-2 space-y-6">
                {/* 1. BANK DETAILS FOR SALARY CREDIT */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <CreditCard size={18} className="text-red-500" />
                        <span>Bank Details for Salary Credit</span>
                      </h3>
                      <p className="text-xs text-neutral-400 font-light mt-0.5">
                        Direct deposit account for monthly salary disbursements, retainers & project completion bonuses.
                      </p>
                    </div>

                    {!isEditingBank && (
                      <button
                        onClick={initBankForm}
                        className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <CreditCard size={13} />
                        <span>Update Bank Info</span>
                      </button>
                    )}
                  </div>

                  {isEditingBank ? (
                    <form onSubmit={handleSaveBank} className="space-y-5 bg-black/60 p-5 sm:p-6 rounded-2xl border border-neutral-800">
                      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                        <div>
                          <h4 className="text-sm font-bold text-white">Edit Salary Account & Payment QR</h4>
                          <p className="text-[11px] text-neutral-400">Configure your direct credit credentials and UPI QR code for studio payouts.</p>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-500 uppercase">Step 1 of 1</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                            Account Holder Name *
                          </label>
                          <input
                            type="text"
                            value={bankForm.accountHolder}
                            onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                            placeholder="Full name as in bank records"
                            className="w-full bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                            Bank Name *
                          </label>
                          <input
                            type="text"
                            value={bankForm.bankName}
                            onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                            placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
                            className="w-full bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1 flex items-center justify-between">
                            <span>Bank Account Number *</span>
                            <span className="text-[10px] text-red-400 font-mono">Direct Deposit</span>
                          </label>
                          <input
                            type="text"
                            value={bankForm.accountNumber}
                            onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                            placeholder="Enter 11-16 digit account number"
                            className="w-full bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1 flex items-center justify-between">
                            <span>IFSC Code *</span>
                            <span className="text-[10px] text-neutral-500 font-mono">11 Characters</span>
                          </label>
                          <input
                            type="text"
                            value={bankForm.ifscCode}
                            onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })}
                            placeholder="e.g. HDFC0001234"
                            className="w-full bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono uppercase"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                            Branch Name & City
                          </label>
                          <input
                            type="text"
                            value={bankForm.branchName}
                            onChange={(e) => setBankForm({ ...bankForm, branchName: e.target.value })}
                            placeholder="e.g. Bandra West, Mumbai"
                            className="w-full bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                            Account Type
                          </label>
                          <select
                            value={bankForm.accountType}
                            onChange={(e) => setBankForm({ ...bankForm, accountType: e.target.value as 'Savings' | 'Current' })}
                            className="w-full bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          >
                            <option value="Savings">Savings Account</option>
                            <option value="Current">Current Account</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1 flex items-center justify-between">
                            <span>UPI ID (Instant Transfers)</span>
                            <span className="text-[10px] text-emerald-400 font-mono">GPay / PhonePe / Paytm</span>
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={bankForm.upiId || ''}
                              onChange={(e) => setBankForm({ ...bankForm, upiId: e.target.value })}
                              placeholder="e.g. yourname@okhdfcbank or 9876543210@paytm"
                              className="flex-1 bg-neutral-900 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                            />
                            <button
                              type="button"
                              onClick={generateQrFromUpi}
                              className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-mono font-medium whitespace-nowrap transition-colors flex items-center gap-1.5"
                              title="Generate standard QR code automatically from this UPI ID"
                            >
                              <Sparkles size={13} className="text-red-400" />
                              <span>Auto-Generate QR</span>
                            </button>
                          </div>
                        </div>

                        {/* Payment QR Code Upload & Preview Field */}
                        <div className="sm:col-span-2 pt-3 border-t border-neutral-800">
                          <label className="block text-[11px] font-mono text-neutral-300 font-semibold mb-1 flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <QrCode size={14} className="text-red-500" />
                              <span>Payment QR Code Image</span>
                            </span>
                            <span className="text-[10px] text-neutral-400">Upload screenshot or enter URL</span>
                          </label>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-neutral-900/80 p-4 rounded-xl border border-neutral-800">
                            {/* QR Preview box */}
                            <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl shadow-md border border-neutral-700 w-36 h-36 mx-auto">
                              {bankForm.qrCodeUrl ? (
                                <img
                                  src={bankForm.qrCodeUrl}
                                  alt="Payment QR Preview"
                                  className="w-32 h-32 object-contain rounded"
                                />
                              ) : (
                                <div className="text-center p-2 text-neutral-400 flex flex-col items-center">
                                  <QrCode size={32} className="text-neutral-400 mb-1" />
                                  <span className="text-[10px] text-neutral-600 font-mono">No QR Image</span>
                                </div>
                              )}
                            </div>

                            {/* Uploader inputs */}
                            <div className="md:col-span-2 space-y-3">
                              <div>
                                <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                                  Option A: Upload QR Image File (PNG, JPG, Screenshot)
                                </label>
                                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-dashed border-neutral-600 text-xs text-white/90 cursor-pointer transition-colors">
                                  <Upload size={14} className="text-red-400" />
                                  <span>Choose QR Code image file</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleQrImageUpload}
                                    className="hidden"
                                  />
                                </label>
                              </div>

                              <div>
                                <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                                  Option B: Or Paste QR Image URL
                                </label>
                                <input
                                  type="text"
                                  value={bankForm.qrCodeUrl || ''}
                                  onChange={(e) => setBankForm({ ...bankForm, qrCodeUrl: e.target.value })}
                                  placeholder="https://... (direct link to QR code image)"
                                  className="w-full bg-neutral-950 border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
                                />
                              </div>

                              {bankForm.qrCodeUrl && (
                                <button
                                  type="button"
                                  onClick={() => setBankForm({ ...bankForm, qrCodeUrl: '' })}
                                  className="text-[11px] text-red-400 hover:text-red-300 underline font-mono flex items-center gap-1"
                                >
                                  <Trash2 size={11} />
                                  <span>Clear QR Code image</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t border-neutral-800">
                        <button
                          type="button"
                          onClick={() => setIsEditingBank(false)}
                          className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-white/70 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs text-white font-semibold transition-colors shadow-md flex items-center gap-1.5"
                        >
                          <Check size={14} />
                          <span>Save Bank & Payment Info</span>
                        </button>
                      </div>
                    </form>
                  ) : currentEmployee.bankDetails ? (
                    (() => {
                      const b = currentEmployee.bankDetails;
                      const effectiveQrUrl =
                        b.qrCodeUrl ||
                        (b.upiId
                          ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(
                              b.upiId
                            )}%26pn=${encodeURIComponent(b.accountHolder || currentEmployee.name)}%26cu=INR`
                          : undefined);

                      return (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                          {/* ── LEFT & CENTER: SPECIFIC CREDENTIALS (Account Number, IFSC, UPI) ── */}
                          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
                            {/* Account Overview Header */}
                            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center font-bold text-sm shrink-0">
                                  <CreditCard size={18} />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-white">{b.accountHolder}</h4>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-300">
                                      {b.accountType}
                                    </span>
                                  </div>
                                  <p className="text-xs text-neutral-400">
                                    {b.bankName} • <span className="font-mono text-neutral-500">{b.branchName || 'Main Branch'}</span>
                                  </p>
                                </div>
                              </div>

                              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 flex items-center gap-1.5 self-start sm:self-auto">
                                <Check size={12} />
                                <span>Verified For Credit</span>
                              </span>
                            </div>

                            {/* ── Key Transfer Credentials: Bank Account No, IFSC Code, UPI ID ── */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {/* 1. Account Number Box */}
                              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3.5 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] uppercase font-mono text-neutral-400">Account Number</span>
                                    <button
                                      onClick={() => copyToClipboard(b.accountNumber, 'Account Number')}
                                      className="text-neutral-400 hover:text-white transition-colors"
                                      title="Copy Account Number"
                                    >
                                      {copiedField === 'Account Number' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                    </button>
                                  </div>
                                  <span className="font-mono text-xs sm:text-sm font-bold text-white tracking-wider block break-all">
                                    {b.accountNumber}
                                  </span>
                                </div>
                                <span className="text-[9px] text-neutral-500 font-mono mt-2">
                                  {b.accountType} Account
                                </span>
                              </div>

                              {/* 2. IFSC Code Box */}
                              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3.5 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] uppercase font-mono text-neutral-400">IFSC Code</span>
                                    <button
                                      onClick={() => copyToClipboard(b.ifscCode, 'IFSC Code')}
                                      className="text-neutral-400 hover:text-white transition-colors"
                                      title="Copy IFSC Code"
                                    >
                                      {copiedField === 'IFSC Code' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                    </button>
                                  </div>
                                  <span className="font-mono text-xs sm:text-sm font-bold text-red-400 tracking-wider block">
                                    {b.ifscCode}
                                  </span>
                                </div>
                                <span className="text-[9px] text-neutral-500 font-mono mt-2 truncate">
                                  {b.bankName}
                                </span>
                              </div>

                              {/* 3. UPI ID Box */}
                              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3.5 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] uppercase font-mono text-neutral-400">UPI ID</span>
                                    {b.upiId && (
                                      <button
                                        onClick={() => copyToClipboard(b.upiId || '', 'UPI ID')}
                                        className="text-neutral-400 hover:text-white transition-colors"
                                        title="Copy UPI ID"
                                      >
                                        {copiedField === 'UPI ID' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                      </button>
                                    )}
                                  </div>
                                  <span className="font-mono text-xs sm:text-sm font-bold text-emerald-400 block break-all">
                                    {b.upiId || 'Not Configured'}
                                  </span>
                                </div>
                                <span className="text-[9px] text-neutral-500 font-mono mt-2">
                                  Instant UPI Transfer
                                </span>
                              </div>
                            </div>

                            {/* Note */}
                            <div className="p-3 bg-neutral-950/80 rounded-xl border border-neutral-800/80 flex items-start gap-2.5 text-[11px] text-neutral-400">
                              <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                              <span>
                                Direct salary deposits take 2-4 hours to reflect after admin payroll execution. Ensure your IFSC code matches your home branch for immediate IMPS credit.
                              </span>
                            </div>
                          </div>

                          {/* ── RIGHT: PAYMENT QR CODE CARD (4 cols) ── */}
                          <div className="lg:col-span-4 bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between items-center text-center">
                            <div className="w-full">
                              <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-800">
                                <div className="flex items-center gap-2">
                                  <QrCode size={15} className="text-red-500" />
                                  <span className="text-xs font-bold text-white">Payment QR Code</span>
                                </div>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-800/50">
                                  Scan & Pay
                                </span>
                              </div>

                              {/* Framed QR Code Image */}
                              <div className="relative p-3 bg-white rounded-2xl shadow-2xl border-4 border-neutral-800 my-2 mx-auto max-w-[210px] group">
                                {effectiveQrUrl ? (
                                  <img
                                    src={effectiveQrUrl}
                                    alt="Payment QR Code"
                                    className="w-44 h-44 object-contain rounded-lg mx-auto"
                                  />
                                ) : (
                                  <div className="w-44 h-44 flex flex-col items-center justify-center bg-neutral-100 text-neutral-600 rounded-lg p-2 text-center mx-auto">
                                    <QrCode size={40} className="text-neutral-400 mb-2" />
                                    <span className="text-[11px] font-bold text-neutral-800">No QR Code Uploaded</span>
                                    <span className="text-[9px] text-neutral-500 mt-0.5">Click Update Bank Info to upload</span>
                                  </div>
                                )}
                              </div>

                              {/* UPI Details Pill */}
                              <div className="mt-3 w-full bg-black/60 border border-neutral-800 rounded-xl p-2 font-mono text-[11px] text-neutral-300 flex items-center justify-between">
                                <span className="text-neutral-500 text-[10px]">UPI:</span>
                                <span className="text-white font-semibold truncate ml-1">{b.upiId || 'Not Configured'}</span>
                                {b.upiId && (
                                  <button
                                    onClick={() => copyToClipboard(b.upiId || '', 'UPI ID')}
                                    className="text-neutral-400 hover:text-white ml-1.5 transition-colors"
                                    title="Copy UPI ID"
                                  >
                                    {copiedField === 'UPI ID' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                                  </button>
                                )}
                              </div>

                              {/* Apps Supported Badges */}
                              <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[9px] font-mono text-neutral-400">
                                <span className="px-1.5 py-0.5 bg-neutral-800 rounded">GPay</span>
                                <span className="px-1.5 py-0.5 bg-neutral-800 rounded">PhonePe</span>
                                <span className="px-1.5 py-0.5 bg-neutral-800 rounded">Paytm</span>
                                <span className="px-1.5 py-0.5 bg-neutral-800 rounded">BHIM</span>
                              </div>
                            </div>

                            {/* Action to update/re-upload QR */}
                            <button
                              onClick={initBankForm}
                              className="mt-4 w-full py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                            >
                              <Upload size={13} />
                              <span>{b.qrCodeUrl ? 'Change / Re-upload QR' : 'Upload Payment QR'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-8 bg-black/40 rounded-xl border border-neutral-800 text-neutral-400 text-xs">
                      <p className="mb-3">No bank details added yet for salary credit.</p>
                      <button
                        onClick={initBankForm}
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors"
                      >
                        Add Bank Account Now
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. KYC & OFFICIAL DOCUMENTS SECTION */}
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <FileCheck size={18} className="text-red-500" />
                        <span>Uploaded Documents & Verification</span>
                      </h3>
                      <p className="text-xs text-neutral-400 font-light mt-0.5">
                        Required government ID, tax documents, and employment contracts for payroll compliance.
                      </p>
                    </div>

                    <button
                      onClick={() => setIsUploadingDoc(true)}
                      className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow"
                    >
                      <Upload size={13} />
                      <span>Upload Document</span>
                    </button>
                  </div>

                  {/* Documents List */}
                  {(!currentEmployee.documents || currentEmployee.documents.length === 0) ? (
                    <div className="text-center py-8 bg-black/40 rounded-xl border border-neutral-800 text-neutral-400 text-xs">
                      No documents uploaded yet. Upload your ID proof or tax certificate for account verification.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {currentEmployee.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="bg-black/60 border border-neutral-800 hover:border-neutral-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-neutral-800 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
                              <FileText size={18} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-xs font-bold text-white">{doc.title}</h4>
                                <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-neutral-800 text-neutral-300">
                                  {doc.type}
                                </span>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-semibold ${
                                  doc.status === 'Verified'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                    : doc.status === 'Pending Verification'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-800'
                                    : 'bg-rose-950 text-rose-400 border border-rose-800'
                                }`}>
                                  {doc.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
                                {doc.fileName} • {doc.fileSize} • Uploaded {doc.uploadDate}
                              </p>
                              {doc.adminNotes && (
                                <p className="text-[10px] text-neutral-400 italic mt-1 bg-neutral-900/80 px-2 py-1 rounded border border-neutral-800">
                                  Admin Note: {doc.adminNotes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center">
                            <button
                              onClick={() => showToast(`Opening preview for ${doc.fileName}`)}
                              className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-white/80 transition-colors flex items-center gap-1"
                            >
                              <Download size={12} />
                              <span>View</span>
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Remove document "${doc.title}"?`)) {
                                  deleteDocument(currentEmployee.id, doc.id);
                                  showToast('Document removed');
                                }
                              }}
                              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors"
                              title="Delete Document"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Document Upload Modal */}
            {isUploadingDoc && (
              <div className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-md w-full shadow-2xl relative">
                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <Upload size={16} className="text-red-500" />
                    <span>Upload Verification Document</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mb-4 font-light">
                    Upload official PDF, JPEG, or PNG files for administrative verification.
                  </p>

                  <form onSubmit={handleUploadDocument} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Document Category *</label>
                      <select
                        value={docForm.type}
                        onChange={(e) => setDocForm({ ...docForm, type: e.target.value as DocumentType })}
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="ID Proof">Government ID / Passport / Aadhaar</option>
                        <option value="Tax ID / PAN">Tax ID / PAN Card</option>
                        <option value="Offer Letter / Contract">Offer Letter / Signed Contract</option>
                        <option value="Experience Certificate">Experience Certificate</option>
                        <option value="Portfolio / Resume">Portfolio / Resume</option>
                        <option value="Other">Other Certificate</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Document Title *</label>
                      <input
                        type="text"
                        value={docForm.title}
                        onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                        placeholder="e.g. Passport Front & Back Page"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Select File (PDF, PNG, JPG) *</label>
                      <input
                        type="file"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setDocForm({
                              ...docForm,
                              fileName: file.name,
                              fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
                              title: docForm.title || file.name.replace(/\.[^/.]+$/, ''),
                            });
                          }
                        }}
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-red-600 file:text-white"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                      <button
                        type="button"
                        onClick={() => setIsUploadingDoc(false)}
                        className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-white/70 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs text-white font-semibold"
                      >
                        Upload Document
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────────────────
            TAB 2: DAILY WORK TRACKER & TIMESHEETS
        ───────────────────────────────────────────────────────────────────────────── */}
        {activeTab === 'tracker' && (
          <div className="space-y-6">
            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Total Hours Logged</span>
                <span className="text-2xl font-bold font-mono text-white">{totalHours.toFixed(1)} <span className="text-xs text-neutral-400 font-normal">hrs</span></span>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Approved Tasks</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">{approvedTasks}</span>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Under Review</span>
                <span className="text-2xl font-bold font-mono text-amber-400">{underReviewTasks}</span>
              </div>
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Total Work Entries</span>
                <span className="text-2xl font-bold font-mono text-red-500">{myWorkLogs.length}</span>
              </div>
            </div>

            {/* Tracker Header & Log Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Briefcase size={18} className="text-red-500" />
                  <span>Work Logged & Output Timeline</span>
                </h3>
                <p className="text-xs text-neutral-400 font-light mt-0.5">
                  Record your completed shots, editorial sequences, color passes, and asset exports for studio review.
                </p>
              </div>

              <button
                onClick={() => setIsLoggingWork(true)}
                className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all shadow-md flex items-center gap-2"
              >
                <Plus size={15} />
                <span>Log Today's Work</span>
              </button>
            </div>

            {/* Work Logs List */}
            {myWorkLogs.length === 0 ? (
              <div className="text-center py-16 bg-neutral-900/50 rounded-2xl border border-neutral-800 text-neutral-400 text-xs">
                <Clock size={32} className="mx-auto mb-3 opacity-30 text-neutral-400" />
                <p className="mb-2">No work entries logged yet.</p>
                <button
                  onClick={() => setIsLoggingWork(true)}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs mt-2"
                >
                  Log Your First Task
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myWorkLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-5 transition-all"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                          <h4 className="text-sm font-bold text-white">{log.projectTitle}</h4>
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-300">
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

                        <p className="text-xs text-neutral-300 leading-relaxed mt-2 whitespace-pre-wrap">
                          {log.taskDescription}
                        </p>

                        {log.deliverableUrl && (
                          <div className="mt-3 flex items-center gap-2">
                            <span className="text-[11px] text-neutral-500 font-mono">Deliverable Link:</span>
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
                            <span className="text-[10px] font-mono text-red-400 block mb-0.5 font-bold uppercase tracking-wide">
                              Studio Admin Feedback / Revisions Note:
                            </span>
                            <p className="text-neutral-200 italic">{log.adminFeedback}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-start">
                        <button
                          onClick={() => {
                            if (confirm(`Delete work entry for "${log.projectTitle}"?`)) {
                              deleteWorkLog(log.id);
                              showToast('Work entry deleted');
                            }
                          }}
                          className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors"
                          title="Delete Entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Modal: Log New Work */}
            {isLoggingWork && (
              <div className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <Clock size={16} className="text-red-500" />
                    <span>Log Daily Work & Output</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mb-4 font-light">
                    Submit your tasks, hours spent, and review deliverable link for admin monitoring.
                  </p>

                  <form onSubmit={handleAddWorkLog} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                        Project / Episode Title *
                      </label>
                      <input
                        type="text"
                        value={workForm.projectTitle}
                        onChange={(e) => setWorkForm({ ...workForm, projectTitle: e.target.value })}
                        placeholder="e.g. CBC Bodycam Ep 49: Night Chase Cut"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                          Craft Category *
                        </label>
                        <select
                          value={workForm.category}
                          onChange={(e) => setWorkForm({ ...workForm, category: e.target.value as WorkCategory })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="Editorial">Editorial</option>
                          <option value="Color Grading">Color Grading</option>
                          <option value="VFX / Comp">VFX / Comp</option>
                          <option value="Sound Design">Sound Design</option>
                          <option value="Motion Graphics">Motion Graphics</option>
                          <option value="3D / CGI">3D / CGI</option>
                          <option value="QC / Delivery">QC / Delivery</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                          Hours Spent *
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="24"
                          value={workForm.hoursSpent}
                          onChange={(e) => setWorkForm({ ...workForm, hoursSpent: parseFloat(e.target.value) || 1 })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                          Date of Work *
                        </label>
                        <input
                          type="date"
                          value={workForm.date}
                          onChange={(e) => setWorkForm({ ...workForm, date: e.target.value })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                          Initial Status
                        </label>
                        <select
                          value={workForm.status}
                          onChange={(e) => setWorkForm({ ...workForm, status: e.target.value as WorkStatus })}
                          className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="Submitted for Review">Submitted for Review</option>
                          <option value="In Progress">In Progress</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                        Task & Output Description *
                      </label>
                      <textarea
                        rows={3}
                        value={workForm.taskDescription}
                        onChange={(e) => setWorkForm({ ...workForm, taskDescription: e.target.value })}
                        placeholder="Detail specific tasks completed, scene timecodes, audio repair or LUT passes applied..."
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                        Deliverable Review URL (Vimeo, Frame.io, Drive, etc.)
                      </label>
                      <input
                        type="url"
                        value={workForm.deliverableUrl}
                        onChange={(e) => setWorkForm({ ...workForm, deliverableUrl: e.target.value })}
                        placeholder="https://vimeo.com/... or Frame.io link"
                        className="w-full bg-black border border-neutral-700 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                      <button
                        type="button"
                        onClick={() => setIsLoggingWork(false)}
                        className="px-4 py-2 rounded-xl bg-neutral-800 text-xs text-white/70 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs text-white font-semibold"
                      >
                        Submit Work Log
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────────────────
            TAB 3: PRODUCTION ASSETS HUB (WITH DYNAMIC SUBOPTIONS)
        ───────────────────────────────────────────────────────────────────────────── */}
        {activeTab === 'assets' && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Folder size={18} className="text-red-500" />
                  <span>Production Assets Toolkit</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Studio-vetted LUTs, Premiere/AE templates, sound design packs, and project master stems.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="Search assets, LUTs, templates..."
                  value={assetSearchQuery}
                  onChange={(e) => setAssetSearchQuery(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Suboption Category Filter Pills */}
            <div className="flex overflow-x-auto gap-2 p-1.5 bg-neutral-900/80 rounded-xl border border-neutral-800 scrollbar-thin">
              <button
                onClick={() => setAssetSubOptionFilter('All')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  assetSubOptionFilter === 'All'
                    ? 'bg-red-600 text-white shadow'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                <span>All Assets</span>
                <span className="text-[10px] opacity-75 font-mono">({(data.productionAssets || []).length})</span>
              </button>

              {(data.assetSubOptions || []).map((sub) => {
                const count = (data.productionAssets || []).filter((a) => a.subOption === sub).length;
                const active = assetSubOptionFilter === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setAssetSubOptionFilter(sub)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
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

            {/* Assets Grid */}
            {(() => {
              const filtered = (data.productionAssets || []).filter((res) => {
                const matchesSub = assetSubOptionFilter === 'All' || res.subOption === assetSubOptionFilter;
                const q = assetSearchQuery.toLowerCase();
                const matchesSearch =
                  !q ||
                  res.title.toLowerCase().includes(q) ||
                  res.description.toLowerCase().includes(q) ||
                  res.subOption.toLowerCase().includes(q) ||
                  (res.fileType && res.fileType.toLowerCase().includes(q));
                return matchesSub && matchesSearch;
              });

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-16 bg-neutral-900/50 rounded-2xl border border-neutral-800 text-neutral-400 text-xs">
                    <Folder size={32} className="mx-auto mb-2 opacity-30 text-neutral-500" />
                    <p>No production assets found matching your filter.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filtered.map((res) => (
                    <div
                      key={res.id}
                      className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-6 flex flex-col justify-between transition-all group"
                    >
                      <div>
                        <div className="flex items-start justify-between mb-3 gap-2 flex-wrap">
                          <span className="px-2.5 py-1 rounded text-[10px] font-mono font-medium bg-red-950/60 text-red-300 border border-red-800/40">
                            {res.subOption}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {res.version && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-neutral-800 text-neutral-300">
                                {res.version}
                              </span>
                            )}
                            {res.fileType && (
                              <span className="text-[10px] font-mono text-neutral-400">
                                {res.fileType}
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="text-sm font-bold text-white mb-2 group-hover:text-red-400 transition-colors leading-snug">
                          {res.title}
                        </h3>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-4 line-clamp-3">
                          {res.description}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 pb-3 mb-3 border-t border-neutral-800 pt-3">
                          <span>Size: {res.size || 'Direct Access'}</span>
                          <span>{res.addedDate || 'Studio Asset'}</span>
                        </div>

                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-red-600 text-white font-medium text-xs transition-colors flex items-center justify-center gap-2"
                        >
                          <Download size={13} />
                          <span>Access Asset / Download</span>
                          <ExternalLink size={11} className="opacity-60" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────────────────
            TAB 4: TRAINING MATERIALS & MASTERCLASSES (WITH DYNAMIC SUBOPTIONS)
        ───────────────────────────────────────────────────────────────────────────── */}
        {activeTab === 'training' && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <GraduationCap size={18} className="text-red-500" />
                  <span>Editorial Masterclasses & SOPs</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Standard operating procedures, pacing masterclasses, color/audio finishing protocols, and workflow documentation.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="Search masterclasses, SOPs..."
                  value={trainingSearchQuery}
                  onChange={(e) => setTrainingSearchQuery(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Suboption Category Filter Pills */}
            <div className="flex overflow-x-auto gap-2 p-1.5 bg-neutral-900/80 rounded-xl border border-neutral-800 scrollbar-thin">
              <button
                onClick={() => setTrainingSubOptionFilter('All')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  trainingSubOptionFilter === 'All'
                    ? 'bg-red-600 text-white shadow'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                <span>All Modules</span>
                <span className="text-[10px] opacity-75 font-mono">({(data.trainingMaterials || []).length})</span>
              </button>

              {(data.trainingSubOptions || []).map((sub) => {
                const count = (data.trainingMaterials || []).filter((t) => t.subOption === sub).length;
                const active = trainingSubOptionFilter === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setTrainingSubOptionFilter(sub)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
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

            {/* Training Grid */}
            {(() => {
              const filtered = (data.trainingMaterials || []).filter((mat) => {
                const matchesSub = trainingSubOptionFilter === 'All' || mat.subOption === trainingSubOptionFilter;
                const q = trainingSearchQuery.toLowerCase();
                const matchesSearch =
                  !q ||
                  mat.title.toLowerCase().includes(q) ||
                  mat.description.toLowerCase().includes(q) ||
                  mat.subOption.toLowerCase().includes(q) ||
                  (mat.instructor && mat.instructor.toLowerCase().includes(q));
                return matchesSub && matchesSearch;
              });

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-16 bg-neutral-900/50 rounded-2xl border border-neutral-800 text-neutral-400 text-xs">
                    <GraduationCap size={32} className="mx-auto mb-2 opacity-30 text-neutral-500" />
                    <p>No training materials found matching your filter.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                        className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl p-6 flex flex-col justify-between transition-all group"
                      >
                        <div>
                          <div className="flex items-start justify-between mb-3 gap-2 flex-wrap">
                            <span className="px-2.5 py-1 rounded text-[10px] font-mono font-medium bg-red-950/60 text-red-300 border border-red-800/40">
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

                          <h3 className="text-sm font-bold text-white mb-1 group-hover:text-red-400 transition-colors leading-snug">
                            {mat.title}
                          </h3>
                          {mat.instructor && (
                            <p className="text-[11px] text-red-400 font-medium mb-2">
                              Mentor: {mat.instructor}
                            </p>
                          )}
                          <p className="text-xs text-neutral-400 leading-relaxed mb-4 line-clamp-3">
                            {mat.description}
                          </p>
                        </div>

                        <div className="space-y-2 pt-3 border-t border-neutral-800">
                          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 mb-2">
                            <span>{mat.fileType || 'INTERNAL SOP'}</span>
                            <span>{mat.duration || 'Self-Paced'}</span>
                          </div>

                          <a
                            href={mat.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-red-600 text-white font-medium text-xs transition-colors flex items-center justify-center gap-2"
                          >
                            <BookOpen size={13} />
                            <span>Launch Course / Open SOP</span>
                            <ExternalLink size={11} className="opacity-60" />
                          </a>

                          {mat.videoUrl && (
                            <a
                              href={mat.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2 rounded-xl bg-black hover:bg-neutral-800 text-neutral-300 hover:text-white font-medium text-[11px] transition-colors flex items-center justify-center gap-1.5 border border-neutral-800"
                            >
                              <FileVideo size={12} className="text-red-400" />
                              <span>Watch Video Stream</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default EmployeePortal;
