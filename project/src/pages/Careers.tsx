import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, CheckCircle, AlertCircle, Briefcase,
  Film, Zap, Palette, Volume2, Box, Layers,
  Globe, TrendingUp, Shield, Clock,
  ChevronDown, Gamepad2, Youtube, Link2, Calendar,
  User, Mail, MapPin, Phone, MessageSquare, Monitor,
} from 'lucide-react';
import { submitJobApplication } from '../lib/supabase';

/* ─── EmailJS ──────────────────────────────────────────────────────────────────
   Template ID: template_w73jog5  (your new HTML template)
   Variables used:
     {{from_name}}       — applicant's name
     {{reply_to}}        — applicant's email
     {{role}}            — desired role
     {{phone}}           — phone number
     {{whatsapp}}        — WhatsApp number
     {{age}}             — age
     {{address}}         — address
     {{has_pc}}          — Yes / No
     {{pc_specs}}        — PC specs or "N/A"
     {{youtube_channel}} — favourite YouTube channel
     {{games_anime}}     — games or anime answer
     {{portfolio}}       — best work link
     {{questions}}       — questions or "None"
     {{application_date}}— formatted date
   ─────────────────────────────────────────────────────────────────────────── */
const EMAILJS_SERVICE_ID  = 'service_ig4bdtk';
const EMAILJS_TEMPLATE_ID = 'template_w73jog5';
const EMAILJS_PUBLIC_KEY  = '5XMJBZmGIDtuQOpY4';

async function sendEmail(params: Record<string, string>): Promise<void> {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id:      EMAILJS_SERVICE_ID,
      template_id:     EMAILJS_TEMPLATE_ID,
      user_id:         EMAILJS_PUBLIC_KEY,
      template_params: params,
    }),
  });
  if (!res.ok) throw new Error(`EmailJS ${res.status}`);
}

// ─── Static data ──────────────────────────────────────────────────────────────
const ROLES = [
  { Icon: Film,    id: 'senior-editor', label: 'Senior Editor',   tags: ['5+ Years', 'Documentary', 'Lead Projects'] },
  { Icon: Palette, id: 'junior-editor', label: 'Junior Editor',   tags: ['1–3 Years', 'Learning', 'Supportive Team'] },
  { Icon: Zap,     id: 'intern',        label: 'Intern',          tags: ['Fresher Friendly', 'Mentored', 'Paid'] },
  { Icon: Layers,  id: 'motion',        label: 'Motion Designer', tags: ['After Effects', 'Cinema 4D', 'Typography'] },
  { Icon: Volume2, id: 'sound',         label: 'Sound Designer',  tags: ['Pro Tools', 'Audio Mix', 'SFX'] },
  { Icon: Box,     id: 'animator',      label: '3D Animator',     tags: ['Blender', 'Cinema 4D', 'Reconstruction'] },
];

const WHY_ITEMS = [
  { Icon: Film,       title: 'REAL CRAFT',    body: "Edit documentaries and true crime that actually airs — not spec work that collects dust." },
  { Icon: Globe,      title: 'FULLY REMOTE',  body: 'Work from anywhere. Async-first workflows that respect your time zone and your life.' },
  { Icon: TrendingUp, title: 'GROW FAST',     body: 'Small team means your work is visible. Great editors become lead editors. We promote from within.' },
  { Icon: Shield,     title: 'NO BS CULTURE', body: 'No micromanagement, no 9-to-5 surveillance. Deliver great work — the rest is yours.' },
];

// ─── Form ─────────────────────────────────────────────────────────────────────
interface FormData {
  role: string; name: string; email: string; address: string;
  phone: string; whatsapp: string; age: string; has_pc: string;
  pc_specs: string; youtube_channel: string; games_anime: string;
  portfolio: string; questions: string; application_date: string;
}
const today = new Date().toISOString().split('T')[0];
const EMPTY: FormData = {
  role: '', name: '', email: '', address: '',
  phone: '', whatsapp: '', age: '', has_pc: '',
  pc_specs: '', youtube_channel: '', games_anime: '',
  portfolio: '', questions: '', application_date: today,
};
type Status = 'idle' | 'sending' | 'success' | 'error';

// ─── Variants — same values as every other page ───────────────────────────────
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

// ─── FloatField — matches Contact.tsx exactly ─────────────────────────────────
// Site conventions:
//   border: border-white/15   (not /12)
//   radius: rounded-lg        (not rounded-xl)
//   height: h-12 / py-3      (not h-13 / py-4)
//   focus:  border-red-500    (no glow shadow — Contact doesn't use it)
//   label resting: top-3     (not top-4)
//   placeholder label: text-white/50 (not /40)
interface FieldProps {
  label: string; name: keyof FormData; type?: string; required?: boolean;
  value: string; focused: string | null; icon?: React.ReactNode;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onFocus: (n: string) => void; onBlur: () => void;
  textarea?: boolean; rows?: number; placeholder?: string;
}
const FloatField: React.FC<FieldProps> = ({
  label, name, type = 'text', required, value, focused, icon,
  onChange, onFocus, onBlur, textarea, rows = 4, placeholder,
}) => {
  const lifted    = focused === name || value.length > 0;
  const isFocused = focused === name;

  const borderCls = isFocused ? 'border-red-500' : 'border-white/15';
  const base      = `w-full bg-transparent border-2 rounded-lg text-white focus:outline-none transition-all duration-300 ${borderCls}`;
  const padLeft   = icon ? 'pl-10' : 'px-4';

  // ── Textarea: always-lifted label (same as SelectField pattern) ───────────
  // bg-transparent + floating label = label clips through border.
  // Solution: label is always above the border, placeholder carries the hint.
  if (textarea) {
    return (
      <div className="relative mt-3">
        {/* Always-lifted label — mt-3 on wrapper gives it room to not clip */}
        <label className={`absolute -top-2.5 left-4 text-xs px-1.5 rounded pointer-events-none z-10 bg-black transition-colors duration-200 ${
          isFocused ? 'text-red-500' : 'text-white/50'
        }`}>
          {label}{required && ' *'}
        </label>
        {icon && (
          <div className={`absolute left-3 top-3.5 pointer-events-none transition-colors duration-200 ${
            isFocused ? 'text-red-500' : 'text-white/30'
          }`}>
            {icon}
          </div>
        )}
        <textarea
          name={name} value={value} rows={rows} required={required}
          onChange={onChange} onFocus={() => onFocus(name)} onBlur={onBlur}
          className={`${base} ${padLeft} pr-4 py-3 resize-none placeholder-white/25`}
          placeholder={placeholder || ''}
          data-cursor-hover="true"
        />
      </div>
    );
  }

  // ── Input: standard floating label ───────────────────────────────────────
  return (
    <div className="relative">
      {icon && (
        <div className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200 ${
          isFocused ? 'text-red-500' : 'text-white/30'
        }`}>
          {icon}
        </div>
      )}
      <input
        type={type} name={name} value={value} required={required}
        onChange={onChange} onFocus={() => onFocus(name)} onBlur={onBlur}
        className={`${base} ${padLeft} pr-4 py-3 h-12 placeholder-transparent`}
        placeholder={label}
        data-cursor-hover="true"
      />
      <label className={`absolute pointer-events-none transition-all duration-200 ${
        lifted
          ? `-top-2.5 left-4 text-xs px-1.5 rounded bg-black z-10 ${isFocused ? 'text-red-500' : 'text-white/50'}`
          : `${icon ? 'left-10' : 'left-4'} top-3 text-white/50 text-sm`
      }`}>
        {label}{required && ' *'}
      </label>
    </div>
  );
};

// ─── SelectField — matches Contact.tsx select pattern exactly ─────────────────
interface SelectProps {
  label: string; name: keyof FormData; required?: boolean;
  value: string; focused: string | null; icon?: React.ReactNode;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onFocus: (n: string) => void; onBlur: () => void;
  options: { value: string; label: string }[];
}
const SelectField: React.FC<SelectProps> = ({
  label, name, required, value, focused, icon, onChange, onFocus, onBlur, options,
}) => {
  const isFocused = focused === name;
  return (
    <div className="relative">
      {/* Always-lifted label — same as Contact's project/budget selects */}
      <label className={`absolute -top-2.5 left-4 text-xs px-1.5 rounded pointer-events-none z-10 bg-black transition-colors duration-200 ${
        isFocused ? 'text-red-500' : 'text-white/50'
      }`}>
        {label}{required && ' *'}
      </label>
      {icon && (
        <div className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200 ${
          isFocused ? 'text-red-500' : 'text-white/30'
        }`}>{icon}</div>
      )}
      <select
        name={name} value={value} required={required}
        onChange={onChange} onFocus={() => onFocus(name)} onBlur={onBlur}
        style={{ colorScheme: 'dark' }}
        className={`w-full h-12 bg-[#0a0a0a] border-2 rounded-lg focus:outline-none transition-all duration-300 appearance-none ${
          icon ? 'pl-10 pr-10' : 'px-4'
        } ${!value ? 'text-white/40' : 'text-white'} ${
          isFocused ? 'border-red-500' : 'border-white/15'
        }`}
        data-cursor-hover="true"
      >
        <option value="" disabled style={{ background: '#0a0a0a', color: 'rgba(255,255,255,0.4)' }}>Select…</option>
        {options.map(o => (
          <option key={o.value} value={o.value} style={{ background: '#0a0a0a', color: '#fff' }}>{o.label}</option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/30">
        <ChevronDown size={14} />
      </div>
    </div>
  );
};

// ─── RadioGroup — styled to match neon-button aesthetics ─────────────────────
interface RadioGroupProps {
  label: string; name: keyof FormData; required?: boolean;
  value: string; options: { value: string; label: string }[];
  onChange: (val: string) => void;
}
const RadioGroup: React.FC<RadioGroupProps> = ({ label, required, value, options, onChange }) => (
  <div>
    {/* Label styled like a floated select label */}
    <p className="text-xs text-white/50 mb-3 uppercase tracking-widest">
      {label}{required && ' *'}
    </p>
    <div className="flex gap-3">
      {options.map(o => (
        <button
          key={o.value} type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 h-12 rounded-lg border-2 text-sm transition-all duration-300 ${
            value === o.value
              ? 'border-red-500 bg-red-500/10 text-white'
              : 'border-white/15 text-white/50 hover:border-white/30 hover:text-white/80'
          }`}
          style={{ fontFamily: "'Orbitron', monospace", fontSize: '0.7rem', letterSpacing: '0.12em' }}
          data-cursor-hover="true"
        >
          {o.value}
        </button>
      ))}
    </div>
  </div>
);

// ─── Section divider — site's red gradient line with centred label ────────────
// Uses the same gradient-line pattern as the Services page deliverables divider.
const SectionDivider: React.FC<{ label: string; icon: React.ReactNode }> = ({ label, icon }) => (
  <div className="flex items-center gap-3 pt-2">
    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
    <div className="flex items-center gap-2 flex-shrink-0">
      <span className="text-red-500/60">{icon}</span>
      <span className="futuristic-heading text-red-500/60"
        style={{ fontSize: '0.58rem', letterSpacing: '0.3em' }}>
        {label}
      </span>
    </div>
    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────
const Careers: React.FC = () => {
  const [form,       setForm]    = useState<FormData>(EMPTY);
  const [focused,    setFocused] = useState<string | null>(null);
  const [status,     setStatus]  = useState<Status>('idle');
  const [errMsg,     setErrMsg]  = useState('');
  const [activeRole, setActive]  = useState('');

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const onRadio = (field: keyof FormData) => (val: string) =>
    setForm(f => ({ ...f, [field]: val }));

  const pickRole = (id: string, label: string) => {
    setActive(id);
    setForm(f => ({ ...f, role: label }));
    setTimeout(() => {
      document.getElementById('careers-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.has_pc) {
      setErrMsg('Please select whether you have a PC or laptop.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    setErrMsg('');
    try {
      const dateFormatted = form.application_date
        ? new Date(form.application_date).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'long', year: 'numeric',
          })
        : today;

      // Safely archive application into Supabase
      submitJobApplication({
        role: form.role || 'Not specified',
        name: form.name,
        email: form.email,
        address: form.address,
        phone: form.phone,
        whatsapp: form.whatsapp,
        age: form.age,
        has_pc: form.has_pc,
        pc_specs: form.pc_specs || 'N/A',
        youtube_channel: form.youtube_channel,
        games_anime: form.games_anime,
        portfolio: form.portfolio || 'Not provided',
        questions: form.questions || 'None',
        application_date: dateFormatted,
      }).catch((err) => console.warn('[Careers] Supabase job application archive failed:', err));

      // Variable names match the HTML template exactly
      await sendEmail({
        from_name:        form.name,
        reply_to:         form.email,
        role:             form.role             || 'Not specified',
        phone:            form.phone,
        whatsapp:         form.whatsapp,
        age:              form.age,
        address:          form.address,
        has_pc:           form.has_pc,
        pc_specs:         form.pc_specs         || 'N/A',
        youtube_channel:  form.youtube_channel,
        games_anime:      form.games_anime,
        portfolio:        form.portfolio        || 'Not provided',
        questions:        form.questions        || 'None',
        application_date: dateFormatted,
      });
      setStatus('success');
      setForm({ ...EMPTY, application_date: today });
      setActive('');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrMsg('Something went wrong. Please email us directly at thehighermotion@gmail.com');
    }
  };

  return (
    <div className="min-h-screen pt-16 sm:pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <motion.div
          className="text-center mb-12 sm:mb-16 md:mb-20"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.08 }} variants={sV}
        >
          <div className="inline-flex items-center gap-3 px-5 py-2.5 mb-6 rounded-full border border-green-500/35 bg-green-500/8">
            <span className="block w-2.5 h-2.5 rounded-full bg-green-400 flex-shrink-0"
              style={{ animation: 'thm-cr-pulse 2s ease-in-out infinite', boxShadow: '0 0 8px rgba(74,222,128,0.6)' }} />
            <Briefcase size={14} className="text-green-400" />
            <span className="futuristic-heading text-green-400"
              style={{ fontSize: '0.75rem', letterSpacing: '0.22em' }}>
              NOW HIRING — REMOTE
            </span>
          </div>

          <h1 className="futuristic-heading text-4xl sm:text-5xl md:text-7xl gradient-text mb-6 shining-text">
            JOIN THE CREW
          </h1>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            We don't hire résumés. We hire people who obsess over the craft —
            editors who feel the cut, colorists who see in emotion, designers who think in motion.
          </p>

          <div className="flex flex-wrap justify-center gap-8 sm:gap-16 mt-10">
            {[
              { value: '100%', label: 'Remote' },
              { value: '6',    label: 'Open Roles' },
              { value: '10+',  label: 'Years Studio' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="futuristic-heading text-2xl sm:text-3xl gradient-text mb-1">{value}</div>
                <div className="text-white/50 text-xs uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Why work here — identical to About values grid ────────────────── */}
        <div className="mb-20 sm:mb-28 md:mb-36">
          <motion.div
            className="text-center mb-12 sm:mb-16"
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.08 }} variants={sV}
          >
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-6 shining-text">
              WHY WORK HERE
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {WHY_ITEMS.map(({ Icon, title, body }, i) => (
              <motion.div
                key={title}
                className="text-center group cursor-pointer"
                variants={cV} initial="hidden" whileInView="visible"
                viewport={{ once: true, amount: 0.05 }} custom={i}
                data-cursor-hover="true"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 border-2 border-red-500 rounded-lg mb-4 sm:mb-6 group-hover:border-white transition-all duration-300">
                  <Icon size={28} className="text-red-500 group-hover:scale-110 transition-all duration-300" />
                </div>
                <h3 className="futuristic-heading text-sm sm:text-base mb-3 group-hover:text-white transition-colors duration-300">
                  {title}
                </h3>
                <p className="text-white/60 text-xs sm:text-sm leading-relaxed">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Open roles — identical to Services cards ──────────────────────── */}
        <div className="mb-20 sm:mb-28 md:mb-36">
          <motion.div
            className="text-center mb-12 sm:mb-16"
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.08 }} variants={sV}
          >
            <h2 className="futuristic-heading text-3xl sm:text-4xl md:text-5xl gradient-text mb-6 shining-text">
              OPEN ROLES
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto">
              All positions are fully remote. Click any role to pre-fill the application below.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {ROLES.map(({ Icon, id, label, tags }, i) => (
              <motion.div
                key={id}
                className={`glass-card p-6 sm:p-8 group cursor-pointer flex flex-col ${
                  activeRole === id
                    ? 'border-red-500/70 shadow-[0_8px_40px_rgba(242,31,12,0.25)]'
                    : ''
                }`}
                variants={cV} initial="hidden" whileInView="visible"
                viewport={{ once: true, amount: 0.05 }} custom={i}
                onClick={() => pickRole(id, label)}
                data-cursor-hover="true"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className={`inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 border-2 rounded-lg transition-all duration-300 ${
                    activeRole === id ? 'border-white' : 'border-red-500 group-hover:border-white'
                  }`}>
                    <Icon size={24} className={`transition-all duration-300 ${
                      activeRole === id ? 'text-white scale-110' : 'text-red-500 group-hover:scale-110'
                    }`} />
                  </div>
                  {activeRole === id && (
                    <span className="futuristic-heading text-red-500"
                      style={{ fontSize: '0.6rem', letterSpacing: '0.2em' }}>
                      SELECTED ✓
                    </span>
                  )}
                </div>

                <h3 className="futuristic-heading text-base sm:text-lg mb-3 group-hover:text-white transition-colors duration-300">
                  {label}
                </h3>

                <div className="w-full h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent mb-4" />

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {tags.map(t => (
                    <span key={t} className="text-xs px-2.5 py-1 rounded-full border border-white/10 text-white/50">{t}</span>
                  ))}
                </div>

                <div className="mt-auto flex items-center gap-2 text-xs uppercase tracking-widest text-red-500/60 group-hover:text-red-400 transition-colors duration-300">
                  <Briefcase size={12} />
                  <span>Apply for this role</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Form + sidebar ───────────────────────────────────────────────── */}
        <motion.div
          id="careers-form"
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-10"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.05 }} variants={sV}
        >

          {/* ── Application form ─────────────────────────────────────────── */}
          <div className="lg:col-span-2">
            <div className="glass-card p-6 sm:p-8 md:p-10">

              <h2 className="futuristic-heading text-2xl sm:text-3xl md:text-4xl gradient-text mb-2 shining-text">
                APPLY NOW
              </h2>
              <p className="text-white/50 text-sm mb-8 leading-relaxed">
                Fill in every field honestly — we read every application personally.
              </p>

              <AnimatePresence mode="wait">
                {status === 'success' ? (

                  /* ── Success state ── */
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                    className="text-center py-16"
                  >
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-2 border-red-500/40 bg-red-500/5 mb-6">
                      <CheckCircle size={40} className="text-red-500" />
                    </div>
                    <h3 className="futuristic-heading text-xl gradient-text mb-3">APPLICATION RECEIVED</h3>
                    <p className="text-white/55 text-sm leading-relaxed max-w-xs mx-auto mb-2">
                      We'll review your work and get back to you within 48 hours.
                    </p>
                    <p className="text-white/30 text-xs mb-8 leading-relaxed"
                      style={{ fontFamily: "'Orbitron', monospace", letterSpacing: '0.06em', fontSize: '0.65rem' }}>
                      Thank you for completing this form.<br />
                      — Co-Founder, The Higher Motion
                    </p>
                    <button className="neon-button" onClick={() => setStatus('idle')} data-cursor-hover="true">
                      SUBMIT ANOTHER
                    </button>
                  </motion.div>

                ) : (

                  /* ── Form ── */
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={onSubmit}
                    className="space-y-5"
                  >

                    {/* SECTION 1 — Position */}
                    <SectionDivider label="POSITION" icon={<Briefcase size={11} />} />

                    <SelectField
                      label="What Is Your Desired Role?" name="role" required
                      value={form.role} focused={focused}
                      icon={<Briefcase size={15} />}
                      onChange={e => {
                        onChange(e);
                        setActive(ROLES.find(r => r.label === e.target.value)?.id || '');
                      }}
                      onFocus={setFocused} onBlur={() => setFocused(null)}
                      options={[
                        { value: 'Senior Editor',    label: 'Senior Editor' },
                        { value: 'Junior Editor',    label: 'Junior Editor' },
                        { value: 'Intern',           label: 'Intern' },
                        { value: 'Motion Designer',  label: 'Motion Designer' },
                        { value: 'Sound Designer',   label: 'Sound Designer' },
                        { value: '3D Animator',      label: '3D Animator' },
                        { value: 'Open Application', label: 'Open Application (other)' },
                      ]}
                    />

                    {/* SECTION 2 — Personal */}
                    <SectionDivider label="PERSONAL INFO" icon={<User size={11} />} />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <FloatField label="Name" name="name" required icon={<User size={15} />}
                        value={form.name} focused={focused} onChange={onChange}
                        onFocus={setFocused} onBlur={() => setFocused(null)} />
                      <FloatField label="Email" name="email" type="email" required icon={<Mail size={15} />}
                        value={form.email} focused={focused} onChange={onChange}
                        onFocus={setFocused} onBlur={() => setFocused(null)} />
                    </div>

                    <FloatField label="Address" name="address" required icon={<MapPin size={15} />}
                      value={form.address} focused={focused} onChange={onChange}
                      onFocus={setFocused} onBlur={() => setFocused(null)} />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <FloatField label="Phone Number" name="phone" type="tel" required icon={<Phone size={15} />}
                        value={form.phone} focused={focused} onChange={onChange}
                        onFocus={setFocused} onBlur={() => setFocused(null)} />
                      <FloatField label="WhatsApp Number" name="whatsapp" type="tel" required icon={<MessageSquare size={15} />}
                        value={form.whatsapp} focused={focused} onChange={onChange}
                        onFocus={setFocused} onBlur={() => setFocused(null)} />
                      <FloatField label="Age" name="age" type="number" required
                        value={form.age} focused={focused} onChange={onChange}
                        onFocus={setFocused} onBlur={() => setFocused(null)} />
                    </div>

                    {/* SECTION 3 — Setup */}
                    <SectionDivider label="YOUR SETUP" icon={<Monitor size={11} />} />

                    <RadioGroup
                      label="Do you have a PC or Laptop?"
                      name="has_pc" required value={form.has_pc}
                      options={[{ value: 'Yes', label: 'Yes' }, { value: 'No', label: 'No' }]}
                      onChange={onRadio('has_pc')}
                    />

                    <AnimatePresence>
                      {form.has_pc === 'Yes' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                          style={{ overflow: 'hidden' }}
                        >
                          <FloatField
                            label="Tell us the specifications of your PC"
                            name="pc_specs" required textarea rows={3}
                            icon={<Monitor size={15} />}
                            value={form.pc_specs} focused={focused} onChange={onChange}
                            onFocus={setFocused} onBlur={() => setFocused(null)}
                            placeholder="e.g. Intel i7, 16GB RAM, GTX 1080, Windows 11…"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* SECTION 4 — Personality */}
                    <SectionDivider label="ABOUT YOU" icon={<Gamepad2 size={11} />} />

                    <FloatField
                      label="Your Favourite YouTube Channel" name="youtube_channel" required
                      icon={<Youtube size={15} />}
                      value={form.youtube_channel} focused={focused} onChange={onChange}
                      onFocus={setFocused} onBlur={() => setFocused(null)}
                    />

                    <FloatField
                      label="Do you play games or watch anime? Write one name."
                      name="games_anime" required icon={<Gamepad2 size={15} />}
                      value={form.games_anime} focused={focused} onChange={onChange}
                      onFocus={setFocused} onBlur={() => setFocused(null)}
                      placeholder="e.g. Attack on Titan / Valorant / None"
                    />

                    {/* SECTION 5 — Your work */}
                    <SectionDivider label="YOUR WORK" icon={<Link2 size={11} />} />

                    <FloatField
                      label="Attach Your Best Work Link" name="portfolio" type="url" required
                      icon={<Link2 size={15} />}
                      value={form.portfolio} focused={focused} onChange={onChange}
                      onFocus={setFocused} onBlur={() => setFocused(null)}
                      placeholder="https://youtube.com/… or drive.google.com/…"
                    />

                    <FloatField
                      label="If you have any questions, write them here."
                      name="questions" textarea rows={3}
                      icon={<MessageSquare size={15} />}
                      value={form.questions} focused={focused} onChange={onChange}
                      onFocus={setFocused} onBlur={() => setFocused(null)}
                      placeholder="Optional — ask us anything."
                    />

                    {/* SECTION 6 — Date */}
                    <SectionDivider label="APPLICATION DATE" icon={<Calendar size={11} />} />

                    {/* Date field — uses same base as FloatField but type="date" needs special handling */}
                    <div className="relative">
                      <label className="absolute -top-2.5 left-4 text-xs text-white/50 bg-black px-1.5 rounded pointer-events-none z-10">
                        Date of Application *
                      </label>
                      <div className="relative">
                        <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                        <input
                          type="date" name="application_date" value={form.application_date} required
                          onChange={onChange}
                          onFocus={() => setFocused('application_date')}
                          onBlur={() => setFocused(null)}
                          style={{ colorScheme: 'dark' }}
                          className={`w-full h-12 bg-[#0a0a0a] border-2 rounded-lg pl-10 pr-4 text-white focus:outline-none transition-all duration-300 ${
                            focused === 'application_date' ? 'border-red-500' : 'border-white/15'
                          }`}
                          data-cursor-hover="true"
                        />
                      </div>
                    </div>

                    {/* Error */}
                    {status === 'error' && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2 p-3 rounded-lg border border-red-500/30 bg-red-500/5 text-sm text-red-400"
                      >
                        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                        <span>{errMsg}</span>
                      </motion.div>
                    )}

                    {/* Closing note */}
                    <div className="pt-2 pb-1 border-t border-white/8 text-center">
                      <p className="text-white/30 text-xs leading-relaxed"
                        style={{ fontFamily: "'Orbitron', monospace", letterSpacing: '0.05em', fontSize: '0.65rem' }}>
                        Thank you for completing this form.<br />
                        <span className="text-white/20">— Co-Founder, The Higher Motion</span>
                      </p>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className={`neon-button w-full flex items-center justify-center gap-3 text-base sm:text-lg py-4 ${
                        status === 'sending' ? 'opacity-60 cursor-not-allowed' : ''
                      }`}
                      data-cursor-hover="true"
                    >
                      {status === 'sending' ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                          SENDING…
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          SUBMIT APPLICATION
                        </>
                      )}
                    </button>

                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Sidebar ───────────────────────────────────────────────────── */}
          <div className="space-y-6">

            <motion.div className="glass-card p-6 sm:p-8" variants={sV} data-cursor-hover="true">
              <h3 className="futuristic-heading text-lg sm:text-xl mb-5 gradient-text">WHAT WE LOOK FOR</h3>
              <ul className="space-y-3">
                {[
                  'A portfolio that shows range and taste',
                  'Obsessive attention to pacing and rhythm',
                  'Experience with factual / documentary content',
                  'Ability to work independently and hit deadlines',
                  'Clear communication — no ego, all craft',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-white/70">
                    <div className="w-1 h-1 rounded-full bg-white/40 mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div className="glass-card p-6 sm:p-8" variants={sV} data-cursor-hover="true">
              <h3 className="futuristic-heading text-lg sm:text-xl mb-5 gradient-text">OUR PROCESS</h3>
              <div className="space-y-4">
                {[
                  { step: '01', label: 'Application', desc: 'Fill this form — be honest and specific' },
                  { step: '02', label: 'Review',      desc: 'We review your work within 48 hours' },
                  { step: '03', label: 'Paid Trial',  desc: 'A short paid test edit to see how you work' },
                  { step: '04', label: 'Welcome',     desc: 'Onboarding and your first real project' },
                ].map(({ step, label, desc }) => (
                  <div key={step} className="flex gap-4 items-start">
                    <div className="futuristic-heading text-red-500 text-lg leading-none w-8 flex-shrink-0">{step}</div>
                    <div>
                      <div className="text-white text-sm font-semibold mb-0.5">{label}</div>
                      <div className="text-white/50 text-xs leading-relaxed">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div className="glass-card p-6 sm:p-8" variants={sV} data-cursor-hover="true">
              <div className="flex items-center gap-3 mb-4">
                <Clock size={20} className="text-red-500 flex-shrink-0" />
                <h3 className="futuristic-heading text-lg sm:text-xl gradient-text">RESPONSE TIME</h3>
              </div>
              <div className="futuristic-heading text-3xl sm:text-4xl gradient-text mb-3">48 HRS</div>
              <p className="text-white/50 text-xs leading-relaxed">
                Every application is read personally. Questions?{' '}
                <a
                  href="mailto:thehighermotion@gmail.com?subject=Careers Enquiry"
                  className="text-red-500 hover:text-white transition-colors duration-200"
                  data-cursor-hover="true"
                >
                  Email us directly →
                </a>
              </p>
            </motion.div>

          </div>
        </motion.div>

      </div>

      <style>{`
        @keyframes thm-cr-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.3; transform: scale(1.7); }
        }
        input[type="date"]::-webkit-calendar-picker-indicator {
          filter: invert(0.4);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default Careers;