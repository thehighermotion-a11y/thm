import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { submitContactInquiry } from '../lib/supabase';

/*
  ─── EmailJS Setup (one-time, 5 minutes) ────────────────────────────────────
  1. Go to https://www.emailjs.com and create a free account
  2. Add Email Service: Gmail → click "Connect Account" → sign in with thehighermotion@gmail.com
  3. Create Email Template:
     - Template Name: "THM Contact Form"
     - Subject:  "New Project Inquiry from {{from_name}}"
     - Body:
         Name:    {{from_name}}
         Email:   {{reply_to}}
         Company: {{company}}
         Project: {{project_type}}
         Budget:  {{budget}}
         Message: {{message}}
     - To Email: thehighermotion@gmail.com
     - Save template → note the Template ID
  4. Copy your Public Key from Account → API Keys
  5. Fill in the three constants below:
  ─────────────────────────────────────────────────────────────────────────── */
const EMAILJS_SERVICE_ID  = 'service_ig4bdtk';   // e.g. "service_abc123"
const EMAILJS_TEMPLATE_ID = 'template_lbg60ai';  // e.g. "template_xyz789"
const EMAILJS_PUBLIC_KEY  = '5XMJBZmGIDtuQOpY4';   // e.g. "AbCdEfGhIjKlMnOp"

// ─── Send via EmailJS REST API (no SDK needed) ────────────────────────────────
async function sendEmail(params: Record<string, string>): Promise<void> {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id:  EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id:     EMAILJS_PUBLIC_KEY,
      template_params: params,
    }),
  });
  if (!res.ok) throw new Error(`EmailJS error: ${res.status}`);
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface FormData {
  name:    string;
  email:   string;
  company: string;
  project: string;
  budget:  string;
  message: string;
}
const EMPTY: FormData = { name: '', email: '', company: '', project: '', budget: '', message: '' };

type Status = 'idle' | 'sending' | 'success' | 'error';

// ─── Animation ────────────────────────────────────────────────────────────────
const sV = {
  hidden:  { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] as const } },
};

// ─── Floating label input ─────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  name: keyof FormData;
  type?: string;
  required?: boolean;
  value: string;
  focused: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onFocus: (name: string) => void;
  onBlur: () => void;
  textarea?: boolean;
  rows?: number;
}
const FloatField: React.FC<FieldProps> = ({
  label, name, type = 'text', required, value, focused,
  onChange, onFocus, onBlur, textarea, rows = 5,
}) => {
  const lifted = focused === name || value.length > 0;
  const base = 'w-full bg-transparent border-2 border-white/15 rounded-lg px-4 text-white placeholder-transparent focus:border-red-500 focus:outline-none transition-all duration-300';
  return (
    <div className="relative">
      {textarea ? (
        <textarea
          name={name} value={value} rows={rows} required={required}
          onChange={onChange} onFocus={() => onFocus(name)} onBlur={onBlur}
          className={`${base} py-3 resize-none`}
          placeholder={label}
          data-cursor-hover="true"
        />
      ) : (
        <input
          type={type} name={name} value={value} required={required}
          onChange={onChange} onFocus={() => onFocus(name)} onBlur={onBlur}
          className={`${base} py-3 h-12`}
          placeholder={label}
          data-cursor-hover="true"
        />
      )}
      <label
        className={`absolute left-4 pointer-events-none transition-all duration-200 ${
          lifted
            ? '-top-2.5 text-xs text-red-500 bg-black px-1.5 rounded'
            : textarea ? 'top-3 text-white/50 text-sm' : 'top-3 text-white/50 text-sm'
        }`}
      >
        {label}{required && ' *'}
      </label>
    </div>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────
const Contact: React.FC = () => {
  const [form,    setForm]    = useState<FormData>(EMPTY);
  const [focused, setFocused] = useState<string | null>(null);
  const [status,  setStatus]  = useState<Status>('idle');
  const [errMsg,  setErrMsg]  = useState('');

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrMsg('');
    try {
      // Archive safely in Supabase
      submitContactInquiry({
        name: form.name,
        email: form.email,
        company: form.company,
        project: form.project,
        budget: form.budget,
        message: form.message,
      }).catch((err) => console.warn('[Contact] Supabase lead archive failed:', err));

      await sendEmail({
        from_name:    form.name,
        reply_to:     form.email,
        company:      form.company || 'Not provided',
        project_type: form.project || 'Not specified',
        budget:       form.budget  || 'Not specified',
        message:      form.message,
      });
      setStatus('success');
      setForm(EMPTY);
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrMsg('Something went wrong. Please email us directly at thehighermotion@gmail.com');
    }
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-32 pb-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          className="text-center mb-12 sm:mb-16"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          variants={sV}
        >
          <h1 className="futuristic-heading text-4xl sm:text-5xl md:text-7xl gradient-text mb-6 shining-text">
            GET IN TOUCH
          </h1>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Ready to bring your vision to life? Let's discuss your project and create something extraordinary together.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16"
          initial="hidden" whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={sV}
        >

          {/* ── Form ── */}
          <div className="glass-card p-6 sm:p-8">
            <h2 className="futuristic-heading text-xl sm:text-2xl mb-6 sm:mb-8 gradient-text">
              START YOUR PROJECT
            </h2>

            {/* Success state */}
            {status === 'success' ? (
              <motion.div
                className="flex flex-col items-center justify-center text-center py-12 gap-4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="w-16 h-16 rounded-full border-2 border-red-500 flex items-center justify-center mb-2">
                  <CheckCircle size={32} className="text-red-500" />
                </div>
                <h3 className="futuristic-heading text-xl gradient-text">Message Sent!</h3>
                <p className="text-white/65 text-sm leading-relaxed max-w-xs">
                  We received your inquiry and will get back to you within 24 hours.
                </p>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-4 neon-button text-sm px-6 py-2"
                  data-cursor-hover="true"
                >
                  Send Another
                </button>
              </motion.div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4 sm:space-y-5">

                {/* Name + Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <FloatField label="Your Name" name="name" required value={form.name} focused={focused} onChange={onChange} onFocus={setFocused} onBlur={() => setFocused(null)} />
                  <FloatField label="Email Address" name="email" type="email" required value={form.email} focused={focused} onChange={onChange} onFocus={setFocused} onBlur={() => setFocused(null)} />
                </div>

                {/* Company + Project Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <FloatField label="Company / Organisation" name="company" value={form.company} focused={focused} onChange={onChange} onFocus={setFocused} onBlur={() => setFocused(null)} />

                  {/* Project type select — label always lifted */}
                  <div className="relative">
                    <label className="absolute -top-2.5 left-4 text-xs text-red-500 bg-black px-1.5 rounded pointer-events-none z-10">
                      Project Type
                    </label>
                    <select
                      name="project" value={form.project}
                      onChange={onChange}
                      onFocus={() => setFocused('project')}
                      onBlur={() => setFocused(null)}
                      style={{ colorScheme: 'dark' }}
                      className={`w-full h-12 bg-[#0a0a0a] border-2 rounded-lg px-4 focus:outline-none transition-all duration-300 appearance-none ${
                        focused === 'project' ? 'border-red-500' : 'border-white/15'
                      } ${!form.project ? 'text-white/40' : 'text-white'}`}
                      data-cursor-hover="true"
                    >
                      <option value="" disabled style={{ background: '#0a0a0a', color: 'rgba(255,255,255,0.4)' }}>Select a type…</option>
                      <option value="Documentary"           style={{ background: '#0a0a0a', color: '#fff' }}>Documentary</option>
                      <option value="True Crime"            style={{ background: '#0a0a0a', color: '#fff' }}>True Crime</option>
                      <option value="Bodycam Editing"       style={{ background: '#0a0a0a', color: '#fff' }}>Bodycam Editing</option>
                      <option value="Courtroom Compilation" style={{ background: '#0a0a0a', color: '#fff' }}>Courtroom Compilation</option>
                      <option value="Commercial"            style={{ background: '#0a0a0a', color: '#fff' }}>Commercial</option>
                      <option value="Tech / YouTube"        style={{ background: '#0a0a0a', color: '#fff' }}>Tech / YouTube</option>
                      <option value="Podcast"               style={{ background: '#0a0a0a', color: '#fff' }}>Podcast</option>
                      <option value="Animation"             style={{ background: '#0a0a0a', color: '#fff' }}>Animation</option>
                      <option value="Other"                 style={{ background: '#0a0a0a', color: '#fff' }}>Other</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
                      <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                    </div>
                  </div>
                </div>

                {/* Budget — label always lifted */}
                <div className="relative">
                  <label className="absolute -top-2.5 left-4 text-xs text-red-500 bg-black px-1.5 rounded pointer-events-none z-10">
                    Budget Range
                  </label>
                  <select
                    name="budget" value={form.budget}
                    onChange={onChange}
                    onFocus={() => setFocused('budget')}
                    onBlur={() => setFocused(null)}
                    style={{ colorScheme: 'dark' }}
                    className={`w-full h-12 bg-[#0a0a0a] border-2 rounded-lg px-4 focus:outline-none transition-all duration-300 appearance-none ${
                      focused === 'budget' ? 'border-red-500' : 'border-white/15'
                    } ${!form.budget ? 'text-white/40' : 'text-white'}`}
                    data-cursor-hover="true"
                  >
                    <option value="" disabled style={{ background: '#0a0a0a', color: 'rgba(255,255,255,0.4)' }}>Select a range…</option>
                    <option value="Under $1,000"       style={{ background: '#0a0a0a', color: '#fff' }}>Under $1,000</option>
                    <option value="$1,000 – $5,000"    style={{ background: '#0a0a0a', color: '#fff' }}>$1,000 – $5,000</option>
                    <option value="$5,000 – $10,000"   style={{ background: '#0a0a0a', color: '#fff' }}>$5,000 – $10,000</option>
                    <option value="$10,000 – $25,000"  style={{ background: '#0a0a0a', color: '#fff' }}>$10,000 – $25,000</option>
                    <option value="$25,000+"           style={{ background: '#0a0a0a', color: '#fff' }}>$25,000+</option>
                    <option value="Let's discuss"      style={{ background: '#0a0a0a', color: '#fff' }}>Let's discuss</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                  </div>
                </div>

                {/* Message */}
                <FloatField label="Tell us about your project" name="message" required textarea rows={5} value={form.message} focused={focused} onChange={onChange} onFocus={setFocused} onBlur={() => setFocused(null)} />

                {/* Error */}
                {status === 'error' && (
                  <div className="flex items-start gap-2 p-3 rounded-lg border border-red-500/30 bg-red-500/5 text-sm text-red-400">
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{errMsg}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className={`neon-button w-full flex items-center justify-center gap-3 text-base sm:text-lg py-4 ${status === 'sending' ? 'opacity-60 cursor-not-allowed' : ''}`}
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
                      SEND MESSAGE
                    </>
                  )}
                </button>

              </form>
            )}
          </div>

          {/* ── Info sidebar ── */}
          <div className="space-y-6 sm:space-y-7">

            {/* Contact details */}
            <motion.div className="glass-card p-6 sm:p-8" variants={sV} data-cursor-hover="true">
              <h3 className="futuristic-heading text-lg sm:text-xl mb-5 gradient-text">CONTACT INFO</h3>
              <div className="space-y-5">
                {[
                  { Icon: Mail,    label: 'Email',    value: 'thehighermotion@gmail.com', href: 'mailto:thehighermotion@gmail.com' },
                  { Icon: Phone,   label: 'WhatsApp', value: '+91 78649 10640',              href: 'https://wa.me/917864910640' },
                  { Icon: MapPin,  label: 'Location', value: 'Siliguri, West Bengal, India', href: undefined },
                ].map(({ Icon, label, value, href }) => (
                  <div key={label} className="flex items-center group">
                    <div className="w-11 h-11 border-2 border-red-500 rounded-lg flex items-center justify-center mr-4 flex-shrink-0 group-hover:border-white transition-all duration-300">
                      <Icon size={18} className="text-red-500 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <div>
                      <div className="text-white/50 text-xs uppercase tracking-widest mb-0.5">{label}</div>
                      {href ? (
                        <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                          className="text-white text-sm hover:text-red-400 transition-colors duration-200">
                          {value}
                        </a>
                      ) : (
                        <div className="text-white text-sm">{value}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Response time */}
            <motion.div className="glass-card p-6 sm:p-8" variants={sV} data-cursor-hover="true">
              <h3 className="futuristic-heading text-lg sm:text-xl mb-4 gradient-text">RESPONSE TIME</h3>
              <div className="flex items-center mb-3">
                <MessageCircle size={18} className="text-red-500 mr-3 flex-shrink-0" />
                <span className="text-white/70 text-sm">We typically respond within</span>
              </div>
              <div className="futuristic-heading text-3xl text-red-500 mb-2">24 HOURS</div>
              <p className="text-white/50 text-xs leading-relaxed">
                For urgent projects, reach us directly on WhatsApp for the fastest response.
              </p>
            </motion.div>

            {/* Office hours */}
            <motion.div className="glass-card p-6 sm:p-8" variants={sV} data-cursor-hover="true">
              <h3 className="futuristic-heading text-lg sm:text-xl mb-4 gradient-text">OFFICE HOURS</h3>
              <div className="space-y-2.5">
                {[
                  { day: 'Monday – Friday', time: '10:00 AM – 8:00 PM IST' },
                  { day: 'Saturday',        time: '11:00 AM – 5:00 PM IST' },
                  { day: 'Sunday',          time: 'By Appointment'         },
                ].map(({ day, time }) => (
                  <div key={day} className="flex justify-between items-center text-sm">
                    <span className="text-white/50">{day}</span>
                    <span className="text-white">{time}</span>
                  </div>
                ))}
              </div>
            </motion.div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;