import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ExternalLink, X, Eye, Youtube, Film, Tv, Mic, Box, Monitor, TrendingUp, Plus, Sparkles, Loader2, Check } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { extractYoutubeId, getYoutubeThumb } from '../data/defaultData';
import { fetchYoutubeVideoMetadata } from '../utils/youtubeMeta';
import type { ProjectCategory } from '../types/siteData';

// ─── Types ────────────────────────────────────────────────────────────────────
type Category = 'All' | 'True Crime' | 'Bodycam' | 'Courtroom' | 'Tech' | 'Podcast' | 'Animation' | 'Commercial';

interface Project {
  id: number;
  title: string;
  category: Category;
  tags: string[];
  description: string;
  thumbnail: string;
  youtubeId?: string;
  externalUrl?: string;
  isLocalVideo?: boolean;
  localVideoLabel?: string;
  driveUrl?: string;
  views?: string;
  duration?: string;
  channel?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
// Handles all YouTube URL formats:
//   https://youtu.be/ID
//   https://www.youtube.com/watch?v=ID
//   https://www.youtube.com/embed/ID
//   https://www.youtube.com/watch?v=ID&si=...
function ytId(url: string): string {
  const m = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}
function ytThumb(id: string): string {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

// ─── Project data ─────────────────────────────────────────────────────────────
const PROJECTS: Project[] = [
  // ── CBC Bodycam ──────────────────────────────────────────────────────────────
  {
    id: 1,
    title: 'How a Perfect Wedding Night Turned Into Complete Disaster',
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'True Crime', 'Documentary', 'CBC'],
    description: 'A shocking bodycam account of how a celebration unraveled into chaos — structured editing and cinematic color grading throughout.',
    thumbnail: ytThumb(ytId('https://youtu.be/PJLtQPpJnAU')),
    youtubeId: ytId('https://youtu.be/PJLtQPpJnAU'),
    externalUrl: 'https://youtu.be/PJLtQPpJnAU?si=etB-oFAvLld0x2BB',
    views: '1.4M', duration: '18:32',
  },
  {
    id: 2,
    title: 'He Jumped in the River to Escape Cops… Worst Decision Ever',
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'True Crime', 'Chase', 'CBC'],
    description: 'Tense bodycam footage edited with precision pacing, sound design, and evidence-based storytelling.',
    thumbnail: ytThumb(ytId('https://youtu.be/Nl20C9qHIJk')),
    youtubeId: ytId('https://youtu.be/Nl20C9qHIJk'),
    externalUrl: 'https://youtu.be/Nl20C9qHIJk?si=ETbA7281_UCtjX9G',
    views: '2.1M', duration: '21:44',
  },
  {
    id: 3,
    title: 'How a Simple Speeding Ticket Turned into 100 mph Disaster',
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Chase', 'True Crime', 'CBC'],
    description: 'A routine traffic stop spirals out of control — tight editing and sound design amplify every moment of tension.',
    thumbnail: ytThumb(ytId('https://youtu.be/c7XraxlwJ0k')),
    youtubeId: ytId('https://youtu.be/c7XraxlwJ0k'),
    externalUrl: 'https://youtu.be/c7XraxlwJ0k?si=d-jmXPr-8opbQnXA',
    views: '2.8M', duration: '19:12',
  },
  {
    id: 4,
    title: "Police Make Shocking Discovery Inside Couple's Home",
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Investigation', 'True Crime', 'CBC'],
    description: 'Evidence-based editing and tight narrative structure revealing a disturbing discovery step by step.',
    thumbnail: ytThumb(ytId('https://youtu.be/MtDX1cgwmAM')),
    youtubeId: ytId('https://youtu.be/MtDX1cgwmAM'),
    externalUrl: 'https://youtu.be/MtDX1cgwmAM?si=K6qaeo3DTgBRnuWj',
    views: '3.2M', duration: '24:10',
  },
  {
    id: 5,
    title: 'The Fastest Way to Get Banned from Every Walmart',
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Surveillance', 'CCTV', 'CBC'],
    description: 'CCTV and bodycam footage structured with sharp cuts that keep audience retention exceptionally high.',
    thumbnail: ytThumb(ytId('https://youtu.be/PfShEIPBX-o')),
    youtubeId: ytId('https://youtu.be/PfShEIPBX-o'),
    externalUrl: 'https://youtu.be/PfShEIPBX-o?si=sNIlVzs23RE47Ugy',
    views: '4.8M', duration: '16:55',
  },
  // ── Finest ───────────────────────────────────────────────────────────────────
  {
    id: 6,
    title: 'Police Respond to Murder In Progress',
    category: 'Bodycam', channel: 'Finest',
    tags: ['Bodycam', 'True Crime', 'Emergency', 'Finest'],
    description: 'Raw, intense bodycam footage with expert pacing and atmospheric sound design building unbearable tension.',
    thumbnail: ytThumb(ytId('https://youtu.be/ct8xivNWKgA')),
    youtubeId: ytId('https://youtu.be/ct8xivNWKgA'),
    externalUrl: 'https://youtu.be/ct8xivNWKgA?si=ERlRqp3yxzr6EIrS',
    views: '5.1M', duration: '28:03',
  },
  // ── Finest Cam ───────────────────────────────────────────────────────────────
  {
    id: 7,
    title: "Cops Discover 2 Year Old's Body Eaten by Alligator",
    category: 'Bodycam', channel: 'Finest Cam',
    tags: ['Bodycam', 'True Crime', 'Investigation', 'FinestCam'],
    description: 'Sensitive and respectful editing of a harrowing case, balancing factual clarity with emotional weight.',
    thumbnail: ytThumb(ytId('https://youtu.be/xRG_t9QjI7Y')),
    youtubeId: ytId('https://youtu.be/xRG_t9QjI7Y'),
    externalUrl: 'https://youtu.be/xRG_t9QjI7Y?si=jLC7LE71ynAF9EhU',
    views: '6.7M', duration: '22:17',
  },
  {
    id: 8,
    title: "The Moment Cops Realized WHY He Wouldn't Get Out of His Car",
    category: 'Bodycam', channel: 'Finest Cam',
    tags: ['Bodycam', 'Chase', 'Tension', 'FinestCam'],
    description: 'Masterful tension-building through sound design, pacing, and CCTV / bodycam intercut editing.',
    thumbnail: ytThumb(ytId('https://youtu.be/hzJd5GzLIck')),
    youtubeId: ytId('https://youtu.be/hzJd5GzLIck'),
    externalUrl: 'https://youtu.be/hzJd5GzLIck?si=wEYlkv28DkGB5wc7',
    views: '8.3M', duration: '19:48',
  },
  {
    id: 9,
    title: "Police Knows She's Hiding a Very Disturbing Secret",
    category: 'Bodycam', channel: 'Finest Cam',
    tags: ['Bodycam', 'Investigation', 'True Crime', 'FinestCam'],
    description: 'Narrative-driven edit that builds suspense through careful clip selection and atmospheric layering.',
    thumbnail: ytThumb(ytId('https://youtu.be/J7OeY_HtIzg')),
    youtubeId: ytId('https://youtu.be/J7OeY_HtIzg'),
    externalUrl: 'https://youtu.be/J7OeY_HtIzg?si=Ylz7cev6No4aSP9k',
    views: '4.2M', duration: '25:30',
  },
  {
    id: 10,
    title: '911 Call Leads to Disgusting House of Horrors',
    category: 'Bodycam', channel: 'Finest Cam',
    tags: ['Bodycam', 'True Crime', '911', 'FinestCam'],
    description: 'Structured around 911 audio with synchronized bodycam footage for maximum factual storytelling impact.',
    thumbnail: ytThumb(ytId('https://youtu.be/frF_Lp6fgms')),
    youtubeId: ytId('https://youtu.be/frF_Lp6fgms'),
    externalUrl: 'https://youtu.be/frF_Lp6fgms?si=sQJPCmlXKjOXX4tL',
    views: '7.9M', duration: '31:14',
  },
  {
    id: 11,
    title: 'Parents Shocked After 8 Year Old Exposes Their Secret',
    category: 'Bodycam', channel: 'Finest Cam',
    tags: ['Bodycam', 'True Crime', 'Investigation', 'FinestCam'],
    description: 'Delicate editing that centers child testimony within a rigorous evidence-based documentary framework.',
    thumbnail: ytThumb(ytId('https://youtu.be/ZH6vFMyywjE')),
    youtubeId: ytId('https://youtu.be/ZH6vFMyywjE'),
    externalUrl: 'https://youtu.be/ZH6vFMyywjE?si=G0zlgVnXLf6c1rvU',
    views: '3.6M', duration: '20:22',
  },
  // ── CC Courtroom ─────────────────────────────────────────────────────────────
  {
    id: 12,
    title: 'Most SHOCKING Courtroom Moments Of 2025',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', 'Compilation', 'CC'],
    description: 'High-retention compilation editing with motion graphics callouts, lower thirds, and tight pacing.',
    thumbnail: ytThumb(ytId('https://youtu.be/nrG788xtR4w')),
    youtubeId: ytId('https://youtu.be/nrG788xtR4w'),
    externalUrl: 'https://youtu.be/nrG788xtR4w?si=AFsFeRasb1c_ZwHI',
    views: '9.1M', duration: '38:47',
  },
  {
    id: 13,
    title: 'Convicts SNAPPING On Their Lawyers In Court...',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', 'Compilation', 'CC'],
    description: 'Explosive courtroom moments cut together with precise rhythm — every reaction lands at the right beat.',
    thumbnail: ytThumb(ytId('https://youtu.be/SFBC3sE0jOM')),
    youtubeId: ytId('https://youtu.be/SFBC3sE0jOM'),
    externalUrl: 'https://youtu.be/SFBC3sE0jOM?si=mv7gHddvMgeHkrnu',
    views: '7.5M', duration: '35:20',
  },
  {
    id: 14,
    title: "Judge Caprio's BEST MOMENTS OF ALL TIME...",
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'Judge Caprio', 'Compilation', 'CC'],
    description: 'Warmth and precision — emotional courtroom moments cut together with rhythm and empathy.',
    thumbnail: ytThumb(ytId('https://youtu.be/xUk_32XNrbs')),
    youtubeId: ytId('https://youtu.be/xUk_32XNrbs'),
    externalUrl: 'https://youtu.be/xUk_32XNrbs?si=2KfCqxqIaQenWJ7q',
    views: '11.4M', duration: '44:20',
  },
  {
    id: 15,
    title: 'Most REMORSELESS Killers OF ALL TIME...',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', 'Killers', 'CC'],
    description: 'Dark, gripping courtroom compilation with expert tone management and cinematic color grading.',
    thumbnail: ytThumb(ytId('https://youtu.be/W-8SMXGNm_s')),
    youtubeId: ytId('https://youtu.be/W-8SMXGNm_s'),
    externalUrl: 'https://youtu.be/W-8SMXGNm_s?si=Ter5oXKyfG2B2x8K',
    views: '14.2M', duration: '52:08',
  },
  {
    id: 16,
    title: 'Serial Killers Reacting To Death Sentences...',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', 'Serial Killers', 'CC'],
    description: 'Chilling compilation edited with deliberate pacing — silence and reaction used as narrative tools.',
    thumbnail: ytThumb(ytId('https://youtu.be/WPZZIvNkrcU')),
    youtubeId: ytId('https://youtu.be/WPZZIvNkrcU'),
    externalUrl: 'https://youtu.be/WPZZIvNkrcU?si=oh_IeXxyMUq1mAy8',
    views: '12.1M', duration: '47:30',
  },
  {
    id: 17,
    title: 'KILLERS Getting DRAGGED Out Of Court...',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', 'Compilation', 'CC'],
    description: 'Fast-paced compilation with seamless transitions and punchy sound design keeping viewers locked in.',
    thumbnail: ytThumb(ytId('https://youtu.be/grDfrw2Hndw')),
    youtubeId: ytId('https://youtu.be/grDfrw2Hndw'),
    externalUrl: 'https://youtu.be/grDfrw2Hndw?si=qlxdJYpJc4Fz6igU',
    views: '18.7M', duration: '41:33',
  },
  {
    id: 18,
    title: 'COLD-BLOODED KILLERS React To Life Sentences',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', 'Killers', 'CC'],
    description: 'Powerful compilation capturing the chilling moment killers hear their fate — expert pacing throughout.',
    thumbnail: ytThumb(ytId('https://youtu.be/mMK6CzR66CU')),
    youtubeId: ytId('https://youtu.be/mMK6CzR66CU'),
    externalUrl: 'https://youtu.be/mMK6CzR66CU?si=9ZF5dMeL9tnAkwjC',
    views: '15.3M', duration: '49:05',
  },
  {
    id: 19,
    title: 'Wife Kills Husband While on 911 Call',
    category: 'Courtroom', channel: 'CC Courtroom',
    tags: ['Courtroom', 'True Crime', '911', 'CC'],
    description: 'Powerful intercut of 911 audio, courtroom footage, and evidence graphics for a chilling narrative.',
    thumbnail: ytThumb(ytId('https://youtu.be/JgGzkZ8vdnU')),
    youtubeId: ytId('https://youtu.be/JgGzkZ8vdnU'),
    externalUrl: 'https://youtu.be/JgGzkZ8vdnU?si=CT_Oje5JixbTIoOq',
    views: '6.4M', duration: '29:15',
  },
  // ── Tech ─────────────────────────────────────────────────────────────────────
  {
    id: 20,
    title: "If I Wanted To Get Rich Again, I Wouldn't Start A Business! (do this instead)",
    category: 'Tech', channel: 'Tech',
    tags: ['Tech', 'YouTube', 'Finance', 'Strategy'],
    description: 'Punchy long-form content with smooth pacing, clean motion graphics and platform-optimized delivery.',
    thumbnail: ytThumb(ytId('https://youtu.be/gt2KqAKgVts')),
    youtubeId: ytId('https://youtu.be/gt2KqAKgVts'),
    externalUrl: 'https://youtu.be/gt2KqAKgVts?si=PaAV0CkUDbr13aCO',
    views: '620K', duration: '16:44',
  },
  {
    id: 21,
    title: "I Bought A $20 Prebuilt Shopify Dropshipping Store So You Don't Have To",
    category: 'Tech', channel: 'Tech',
    tags: ['Tech', 'YouTube', 'Editing', 'Shopify'],
    description: 'Tight, engaging long-form tech content with clean motion graphics, smooth pacing and platform-optimized delivery.',
    thumbnail: ytThumb(ytId('https://youtu.be/OcfGopd1LWI')),
    youtubeId: ytId('https://youtu.be/OcfGopd1LWI'),
    externalUrl: 'https://youtu.be/OcfGopd1LWI?si=umASsqNJDblSm7Z-',
    views: '420K', duration: '14:28',
  },
  // ── Podcast ──────────────────────────────────────────────────────────────────
  {
    id: 22,
    title: "My Neighbor Called the Police on Me…Because I Wouldn't Marry His Son! | Reddit Stories",
    category: 'Podcast', channel: 'Podcast',
    tags: ['Podcast', 'Reddit', 'Storytelling', 'Editing'],
    description: 'Dynamic podcast-style edit with animated callouts, background music layering and tight narrative flow.',
    thumbnail: ytThumb(ytId('https://youtu.be/LG-RX5YvIls')),
    youtubeId: ytId('https://youtu.be/LG-RX5YvIls'),
    externalUrl: 'https://youtu.be/LG-RX5YvIls?si=XhjONvh-FIfetQiy',
    views: '1.1M', duration: '22:10',
  },
  // ── Animation ────────────────────────────────────────────────────────────────
  {
    id: 23,
    title: 'The Purest Coding Style, Where Bugs Are Near Impossible',
    category: 'Animation', channel: 'Animation',
    tags: ['Animation', '2D', 'Tech', 'Explainer'],
    description: '2D explainer animation with precise timing, clean keyframing and a visual language that makes complex concepts instantly clear.',
    thumbnail: ytThumb(ytId('https://youtu.be/HlgG395PQWw')),
    youtubeId: ytId('https://youtu.be/HlgG395PQWw'),
    externalUrl: 'https://youtu.be/HlgG395PQWw?si=TX4NXRI3DOF7mHAQ',
    views: '890K', duration: '11:05',
  },
  // ── Commercial ───────────────────────────────────────────────────────────────
  {
    id: 24,
    title: 'Greenbee Corporate Promotional Video',
    category: 'Commercial', channel: 'Commercial',
    tags: ['Commercial', 'Corporate', 'Promo', 'Motion Graphics'],
    description: 'Sleek corporate promotional video with branded motion graphics, professional colour grade and a polished delivery.',
    thumbnail: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800',
    isLocalVideo: true,
    localVideoLabel: 'Greenbee Corporate Promotional Video.mp4',
    driveUrl: 'https://drive.google.com/file/d/1BTkrsNRb7EFjWRcbw8nF7FO9ElPQzlrq/view?usp=sharing',
    views: '—', duration: '3:20',
  },
  {
    id: 25,
    title: 'Eduventure Pitch Deck Video',
    category: 'Commercial', channel: 'Commercial',
    tags: ['Commercial', 'Pitch', 'EdTech', 'Animation'],
    description: 'High-impact pitch deck video combining 2D animation, data visualisation and a compelling investor-facing narrative.',
    thumbnail: 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=800',
    isLocalVideo: true,
    localVideoLabel: 'Eduventure Pitchdeck video.mp4',
    driveUrl: 'https://drive.google.com/file/d/1T_dQIkw5BueOaImZXeZza3vJo7EdJaN0/view?usp=sharing',
    views: '—', duration: '4:10',
  },
  {
    id: 26,
    title: 'Airomatic — Product Film',
    category: 'Commercial', channel: 'Commercial',
    tags: ['Commercial', 'Product', '3D', 'VFX'],
    description: '3D render integration, VFX compositing and cinematic colour grading for a premium product film.',
    thumbnail: 'https://images.pexels.com/photos/2034851/pexels-photo-2034851.jpeg?auto=compress&cs=tinysrgb&w=800',
    isLocalVideo: true,
    localVideoLabel: 'Airomatic Last Render.mp4',
    driveUrl: 'https://drive.google.com/file/d/1KAM0knl5c_9YaDzA3qqxDDsG09cETimI/view?usp=sharing',
    views: '—', duration: '1:58',
  },
  // ── CBC Bodycam (new additions) ───────────────────────────────────────────
  {
    id: 27,
    title: "The Most Embarrassing Public Arrest You'll Ever See",
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'True Crime', 'Arrest', 'CBC'],
    description: 'A perfectly structured edit that lets the footage speak for itself — pacing and sound design work in lockstep with every unfolding moment.',
    thumbnail: ytThumb(ytId('https://youtu.be/Zc_9wWP3G1s')),
    youtubeId: ytId('https://youtu.be/Zc_9wWP3G1s'),
    externalUrl: 'https://youtu.be/Zc_9wWP3G1s?si=37XWMAwy1wOkTEn3',
    views: '3.1M', duration: '17:42',
  },
  {
    id: 28,
    title: "How a Teen's 2 Month Manhunt Ended in 5 Seconds",
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Manhunt', 'True Crime', 'CBC'],
    description: 'Two months of build-up condensed into a gripping short-form narrative — editorial structure and tension-pacing at their best.',
    thumbnail: ytThumb(ytId('https://youtu.be/u-5ExvOvnzY')),
    youtubeId: ytId('https://youtu.be/u-5ExvOvnzY'),
    externalUrl: 'https://youtu.be/u-5ExvOvnzY?si=XgmrEHaCv7uR8Id7',
    views: '2.6M', duration: '14:58',
  },
  {
    id: 29,
    title: "Simple Traffic Stop Turns into Cop's Worst Nightmare",
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Chase', 'True Crime', 'CBC'],
    description: 'Routine becomes chaos — tight editorial rhythm and immersive sound design keep the viewer locked in from the first frame.',
    thumbnail: ytThumb(ytId('https://youtu.be/HqCeo8qnzmc')),
    youtubeId: ytId('https://youtu.be/HqCeo8qnzmc'),
    externalUrl: 'https://youtu.be/HqCeo8qnzmc?si=JekPfc-fpGyAYZJt',
    views: '4.3M', duration: '22:15',
  },
  {
    id: 30,
    title: 'When the Entire Police Force Hunts You Down',
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Chase', 'Emergency', 'CBC'],
    description: 'Multi-angle bodycam and aerial footage cut into a cohesive pursuit narrative with cinematic colour and atmospheric sound.',
    thumbnail: ytThumb(ytId('https://youtu.be/eCeW9nb-xpU')),
    youtubeId: ytId('https://youtu.be/eCeW9nb-xpU'),
    externalUrl: 'https://youtu.be/eCeW9nb-xpU?si=Uraa20dN3-k939a2',
    views: '5.8M', duration: '26:30',
  },
  {
    id: 31,
    title: 'Teens Realize Cops Discovered Their Sick Secret',
    category: 'Bodycam', channel: 'CBC Bodycam',
    tags: ['Bodycam', 'Investigation', 'True Crime', 'CBC'],
    description: 'Deliberate, suspenseful editing guides the viewer through a chilling discovery — evidence callouts and precise cut timing throughout.',
    thumbnail: ytThumb(ytId('https://youtu.be/A1z5sSCUqvU')),
    youtubeId: ytId('https://youtu.be/A1z5sSCUqvU'),
    externalUrl: 'https://youtu.be/A1z5sSCUqvU?si=gzhWX6Ug-hg2Wx2H',
    views: '3.9M', duration: '20:44',
  },
];

// ─── Config ───────────────────────────────────────────────────────────────────
const CATEGORIES: { id: Category; label: string; Icon: React.ElementType }[] = [
  { id: 'All',        label: 'All Works',  Icon: Film        },
  { id: 'Bodycam',    label: 'Bodycam',    Icon: Tv          },
  { id: 'Courtroom',  label: 'Courtroom',  Icon: Monitor     },
  { id: 'True Crime', label: 'True Crime', Icon: Eye         },
  { id: 'Tech',       label: 'Tech',       Icon: TrendingUp  },
  { id: 'Podcast',    label: 'Podcast',    Icon: Mic         },
  { id: 'Animation',  label: 'Animation',  Icon: Box         },
  { id: 'Commercial', label: 'Commercial', Icon: ExternalLink },
];

const CAT_PILL: Record<string, string> = {
  'True Crime':  'bg-red-950/80     text-red-300     border-red-500/25',
  'Bodycam':     'bg-orange-950/80  text-orange-300  border-orange-500/25',
  'Courtroom':   'bg-violet-950/80  text-violet-300  border-violet-500/25',
  'Tech':        'bg-blue-950/80    text-blue-300    border-blue-500/25',
  'Podcast':     'bg-emerald-950/80 text-emerald-300 border-emerald-500/25',
  'Animation':   'bg-amber-950/80   text-amber-300   border-amber-500/25',
  'Commercial':  'bg-teal-950/80    text-teal-300    border-teal-500/25',
};

const DELIVERABLES: Record<string, string[]> = {
  'True Crime':  ['Narrative Editing', 'Sound Design', 'Color Grading', 'Motion Graphics'],
  'Bodycam':     ['Bodycam Structuring', 'Narrative Editing', 'SFX Design', 'Evidence Graphics', 'Color Grading'],
  'Courtroom':   ['Compilation Editing', 'Lower Thirds', 'Color Grading', 'Motion Graphics', 'Sound Mix'],
  'Tech':        ['Long-form Editing', 'Motion Graphics', 'Sound Design', 'Platform Optimization'],
  'Podcast':     ['Podcast Editing', 'Audio Cleanup', 'Animated Callouts', 'Background Score'],
  'Animation':   ['2D Animation', 'Motion Design', 'Sound Design', 'Timing & Keyframing'],
  'Commercial':  ['Color Grading', 'Motion Graphics', 'VFX', '3D Integration', 'Sound Mix'],
};

function totalViewsStr(items: Project[]): string {
  const sum = items
    .map(p => p.views ?? '0')
    .filter(v => v !== '—')
    .map(v => parseFloat(v.replace('M', 'e6').replace('K', 'e3')))
    .filter(n => !isNaN(n))
    .reduce((a, b) => a + b, 0);
  if (sum >= 1e9) return `${(sum / 1e9).toFixed(1)}B+`;
  return `${(sum / 1e6).toFixed(0)}M+`;
}

const cardV = {
  hidden:  { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.42, delay: Math.min(i * 0.035, 0.35), ease: [0.23, 1, 0.32, 1] as const },
  }),
};

const YTEmbed: React.FC<{ id: string }> = ({ id }) => (
  <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, background: '#000' }}>
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&color=red`}
      title="YouTube video"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
    />
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────
const Works: React.FC = () => {
  const { data, addProject } = useSiteData();
  const PROJECTS = data.projects;
  const [selected, setSelected] = useState<Project | null>(null);
  const [filter, setFilter]     = useState<Category>('All');
  const [playing, setPlaying]   = useState(false);
  const modalRef                = useRef<HTMLDivElement>(null);

  // ── Add Clip Modal State ──
  const [isAddingClip, setIsAddingClip] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [metaStatus, setMetaStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [clipForm, setClipForm] = useState({
    youtubeUrl: '',
    title: '',
    category: 'Bodycam' as ProjectCategory,
    channel: '',
    views: '2.5M',
    duration: '18:30',
    description: '',
    tags: 'Bodycam, True Crime, 4K Remaster',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleAutoFetchClip = async (urlInput?: string) => {
    const target = urlInput !== undefined ? urlInput : clipForm.youtubeUrl;
    const ytid = extractYoutubeId(target);
    if (!ytid) {
      setMetaStatus({ type: 'error', msg: 'Please enter a valid YouTube link or ID first.' });
      return;
    }
    setIsFetchingMeta(true);
    setMetaStatus(null);
    try {
      const res = await fetchYoutubeVideoMetadata(target, { viewsWithSuffix: false });
      if (res.success) {
        setClipForm(prev => ({
          ...prev,
          title: res.title || prev.title,
          channel: res.channel || prev.channel,
          views: res.views || prev.views,
          duration: res.duration || prev.duration,
          description: prev.description || `High-energy cinematic documentary edit produced for ${res.channel}.`,
        }));
        setMetaStatus({
          type: 'success',
          msg: `Auto-fetched: "${res.title.slice(0, 32)}..." (${res.channel} • ${res.views} views)`,
        });
      } else {
        setMetaStatus({ type: 'error', msg: res.error || 'Could not fetch video details' });
      }
    } catch {
      setMetaStatus({ type: 'error', msg: 'Network error fetching video metadata' });
    } finally {
      setIsFetchingMeta(false);
    }
  };

  const filtered = filter === 'All'
    ? PROJECTS
    : filter === 'True Crime'
      ? PROJECTS.filter(p => ['Bodycam', 'Courtroom', 'True Crime'].includes(p.category))
      : PROJECTS.filter(p => p.category === filter);

  const openModal = (p: Project) => {
    setSelected(p); setPlaying(false);
    document.body.style.overflow = 'hidden';
  };
  const closeModal = useCallback(() => {
    setSelected(null); setPlaying(false);
    document.body.style.overflow = '';
  }, []);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [closeModal]);

  useEffect(() => {
    if (selected && modalRef.current) modalRef.current.scrollTop = 0;
  }, [selected]);

  const modalRoot = typeof document !== 'undefined'
    ? (document.getElementById('modal-root') ?? document.body) : null;

  const TOTAL_VIEWS = totalViewsStr(PROJECTS);
  const YT_COUNT    = PROJECTS.filter(p => p.youtubeId).length;

  return (
    <div className="min-h-screen pt-20 sm:pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* ── Header ── */}
        <motion.div
          className="text-center mb-10 sm:mb-14"
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.75, ease: [0.23, 1, 0.32, 1] }}
        >
          <h1 className="futuristic-heading text-4xl sm:text-5xl md:text-7xl gradient-text mb-4 shining-text">
            FEATURED WORKS
          </h1>
          <p className="text-sm sm:text-base text-white/50 max-w-xl mx-auto leading-relaxed tracking-wide">
            The best team for documentary with high motion — from raw bodycam footage
            to courtroom drama, long-form tech to cinematic commercials.
          </p>
        </motion.div>

        {/* ── Stats bar ── */}
        <motion.div
          className="flex flex-wrap justify-center gap-8 sm:gap-16 mb-12"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {[
            { val: `${PROJECTS.length}+`, label: 'Projects'    },
            { val: TOTAL_VIEWS,           label: 'Total Views' },
            { val: `${YT_COUNT}`,         label: 'On YouTube'  },
            { val: '7',                   label: 'Formats'     },
          ].map(({ val, label }) => (
            <div key={label} className="text-center">
              <div className="futuristic-heading text-xl sm:text-2xl gradient-text">{val}</div>
              <div className="text-[10px] text-white/30 uppercase tracking-[0.2em] mt-0.5">{label}</div>
            </div>
          ))}
        </motion.div>

        {/* ── Category filters & Add Clip action ── */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          <motion.div
            className="flex flex-wrap justify-center md:justify-start gap-2 sm:gap-2.5"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.2 }}
          >
            {CATEGORIES.map(({ id, label, Icon }) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  onClick={() => { setFilter(id); setPlaying(false); }}
                  data-cursor-hover="true"
                  className={`
                    inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2
                    text-[10px] sm:text-xs font-bold uppercase tracking-widest
                    rounded-full border transition-all duration-200
                    ${active
                      ? 'border-red-500 bg-red-500/10 text-red-400 shadow-[0_0_14px_rgba(242,31,12,0.18)]'
                      : 'border-white/10 text-white/35 hover:border-white/25 hover:text-white/65'
                    }
                  `}
                >
                  <Icon size={10} />
                  {label}
                </button>
              );
            })}
          </motion.div>

          {/* Add Clip to Catalog Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            onClick={() => {
              setClipForm({
                youtubeUrl: '',
                title: '',
                category: (filter !== 'All' ? filter : 'Bodycam') as ProjectCategory,
                channel: '',
                views: '2.5M',
                duration: '18:30',
                description: '',
                tags: 'Bodycam, True Crime, 4K Remaster',
              });
              setMetaStatus(null);
              setIsAddingClip(true);
            }}
            data-cursor-hover="true"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold tracking-wider uppercase transition-all shadow-[0_0_24px_rgba(242,31,12,0.4)] hover:shadow-[0_0_32px_rgba(242,31,12,0.6)] hover:scale-105 active:scale-95 shrink-0"
          >
            <Plus size={14} className="stroke-[3]" />
            <span>+ Add Clip to Catalog</span>
          </motion.button>
        </div>

        {/* ── Project count ── */}
        <div className="text-center mb-7">
          <span className="text-[10px] text-white/20 uppercase tracking-[0.25em]">
            {filtered.length} project{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* ── Grid ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            className="video-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {filtered.map((project, i) => (
              <motion.div
                key={project.id}
                className="video-card group"
                variants={cardV}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.08 }}
                custom={i}
                onClick={() => openModal(project)}
                data-cursor-hover="true"
              >
                <div className="video-thumbnail">
                  <img
                    src={project.youtubeId ? ytThumb(project.youtubeId) : project.thumbnail}
                    alt={project.title}
                    loading="lazy"
                    onError={e => { (e.target as HTMLImageElement).src = project.thumbnail; }}
                  />
                  {/* Play overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/50">
                    <div className="w-14 h-14 rounded-full bg-red-500/20 border-2 border-red-500 backdrop-blur-sm flex items-center justify-center scale-90 group-hover:scale-100 transition-transform duration-300 shadow-[0_0_28px_rgba(242,31,12,0.4)]">
                      <Play size={22} className="text-white ml-1" fill="white" />
                    </div>
                  </div>
                  {project.duration && <div className="video-duration">{project.duration}</div>}
                  {/* Category pill */}
                  <div className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full border backdrop-blur-sm ${CAT_PILL[project.category] ?? 'bg-black/60 text-white/50 border-white/10'}`}>
                    {project.category}
                  </div>
                  {/* Source badge */}
                  {project.youtubeId && (
                    <div className="absolute top-2.5 right-2.5 bg-red-600/85 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center">
                      <Youtube size={10} className="text-white" />
                    </div>
                  )}
                  {project.isLocalVideo && !project.youtubeId && (
                    <div className="absolute top-2.5 right-2.5 border border-white/15 bg-black/50 backdrop-blur-sm rounded px-1.5 py-0.5 text-[9px] text-white/40 uppercase tracking-wider">
                      Drive
                    </div>
                  )}
                </div>

                <div className="video-info">
                  {project.channel && (
                    <p className="text-[10px] text-red-500/60 uppercase tracking-widest mb-1 font-semibold">
                      {project.channel}
                    </p>
                  )}
                  <h3 className="video-title line-clamp-2 leading-snug">{project.title}</h3>
                  <div className="flex flex-wrap gap-1 mt-1.5 mb-2">
                    {project.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="px-1.5 py-0.5 text-[9px] rounded border border-white/8 text-white/28 uppercase tracking-wider">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="video-meta">
                    {project.views && project.views !== '—' && (
                      <div className="flex items-center gap-1 text-white/38 text-xs">
                        <Eye size={10} /> {project.views} views
                      </div>
                    )}
                    {project.duration && <span className="text-white/28 text-xs">{project.duration}</span>}
                  </div>
                  <p className="text-white/38 text-xs mt-1.5 line-clamp-2 leading-relaxed">{project.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Modal ── */}
      {modalRoot && createPortal(
        <AnimatePresence>
          {selected && (
            <motion.div
              onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'fixed', inset: 0, zIndex: 8000,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '16px',
                background: 'rgba(0,0,0,0.85)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <motion.div
                ref={modalRef}
                onClick={e => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 20 }}
                transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
                style={{
                  position: 'relative', width: '100%', maxWidth: '960px',
                  maxHeight: 'calc(100vh - 32px)',
                  background: '#0d0d0d',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(242,31,12,0.08)',
                  display: 'flex', flexDirection: 'column',
                }}
              >
                {/* Close button */}
                <button
                  onClick={closeModal}
                  data-cursor-hover="true"
                  style={{
                    position: 'absolute', top: '14px', right: '14px', zIndex: 50,
                    width: '34px', height: '34px', borderRadius: '50%',
                    background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(255,255,255,0.18)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'rgba(255,255,255,0.75)', cursor: 'pointer',
                    backdropFilter: 'blur(8px)', boxShadow: '0 2px 12px rgba(0,0,0,0.6)',
                    transition: 'all 0.18s ease', flexShrink: 0,
                  }}
                  onMouseEnter={e => {
                    const b = e.currentTarget;
                    b.style.background = 'rgba(220,38,38,0.15)';
                    b.style.borderColor = 'rgba(220,38,38,0.5)';
                    b.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    const b = e.currentTarget;
                    b.style.background = 'rgba(0,0,0,0.75)';
                    b.style.borderColor = 'rgba(255,255,255,0.18)';
                    b.style.color = 'rgba(255,255,255,0.75)';
                  }}
                >
                  <X size={15} strokeWidth={2.5} />
                </button>

                {/* Two-column layout */}
                <div
                  className="modal-inner-layout"
                  style={{ display: 'flex', flexDirection: 'row', height: '100%', overflow: 'hidden', minHeight: 0 }}
                >
                  {/* LEFT — video / thumbnail */}
                  <div style={{ flex: '0 0 52%', position: 'relative', background: '#000', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden', minHeight: '320px' }}>
                    {playing && selected.youtubeId ? (
                      <YTEmbed id={selected.youtubeId} />
                    ) : (
                      <div className="relative select-none" style={{ height: '100%' }}>
                        <img
                          src={selected.youtubeId ? ytThumb(selected.youtubeId) : selected.thumbnail}
                          alt={selected.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', minHeight: '320px' }}
                          onError={e => { (e.target as HTMLImageElement).src = selected.thumbnail; }}
                        />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)' }} />

                        {(selected.youtubeId || selected.isLocalVideo) && (
                          <button
                            style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px', background: 'transparent', border: 'none', cursor: 'pointer' }}
                            onClick={() => {
                              if (selected.youtubeId) setPlaying(true);
                              else if (selected.driveUrl) window.open(selected.driveUrl, '_blank', 'noopener,noreferrer');
                            }}
                            data-cursor-hover="true"
                          >
                            <div
                              style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(220,38,38,0.18)', border: '2px solid rgb(220,38,38)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(242,31,12,0.35)', transition: 'transform 0.25s ease, background 0.25s ease' }}
                              onMouseEnter={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = 'scale(1.1)'; d.style.background = 'rgba(220,38,38,0.35)'; }}
                              onMouseLeave={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = 'scale(1)'; d.style.background = 'rgba(220,38,38,0.18)'; }}
                            >
                              <Play size={28} color="white" fill="white" style={{ marginLeft: '4px' }} />
                            </div>
                            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
                              {selected.isLocalVideo ? 'View on Google Drive' : 'Play Video'}
                            </span>
                          </button>
                        )}

                        <div style={{ position: 'absolute', bottom: '14px', left: '14px', right: '14px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', pointerEvents: 'none' }}>
                          <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border backdrop-blur-sm ${CAT_PILL[selected.category] ?? 'bg-black/60 text-white/50 border-white/10'}`}>
                            {selected.category}
                          </span>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            {selected.channel && (
                              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', background: 'rgba(0,0,0,0.5)', borderRadius: '4px', padding: '2px 8px', backdropFilter: 'blur(4px)' }}>
                                {selected.channel}
                              </span>
                            )}
                            {selected.duration && (
                              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)', background: 'rgba(0,0,0,0.6)', borderRadius: '4px', padding: '3px 8px', backdropFilter: 'blur(4px)' }}>
                                {selected.duration}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT — info panel */}
                  <div style={{ flex: '1 1 48%', overflowY: 'auto', overflowX: 'hidden', padding: '28px 28px 24px 24px', display: 'flex', flexDirection: 'column', gap: '0', background: '#0d0d0d', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
                    {selected.channel && (
                      <p style={{ fontSize: '10px', color: 'rgba(220,38,38,0.6)', letterSpacing: '0.22em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '8px' }}>
                        {selected.channel}
                      </p>
                    )}
                    <h2 className="futuristic-heading gradient-text" style={{ fontSize: 'clamp(16px, 2vw, 22px)', lineHeight: 1.25, marginBottom: '10px' }}>
                      {selected.title}
                    </h2>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                      {selected.views && selected.views !== '—' && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.32)' }}>
                          <Eye size={10} /> {selected.views} views
                        </span>
                      )}
                      {selected.duration && (
                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.28)' }}>
                          {selected.duration}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '14px' }}>
                      {selected.tags.map(tag => (
                        <span key={tag} style={{ padding: '2px 8px', fontSize: '9px', borderRadius: '4px', border: '1px solid rgba(220,38,38,0.15)', color: 'rgba(220,38,38,0.5)', background: 'rgba(220,38,38,0.04)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.58)', lineHeight: 1.65, marginBottom: '16px' }}>
                      {selected.description}
                    </p>

                    <div style={{ padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', marginBottom: '16px' }}>
                      <p style={{ fontSize: '9px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(220,38,38,0.5)', fontWeight: 700, marginBottom: '10px' }}>
                        What we delivered
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {(DELIVERABLES[selected.category] ?? ['Editing', 'Color Grading', 'Sound Design']).map(d => (
                          <span key={d} style={{ padding: '4px 10px', fontSize: '11px', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', background: 'rgba(255,255,255,0.02)' }}>
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>

                    {selected.isLocalVideo && (
                      <div style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)', textAlign: 'center', marginBottom: '14px' }}>
                        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.28)', lineHeight: 1.6 }}>
                          Private client deliverable — available via Google Drive.<br />
                          <span style={{ color: 'rgba(255,255,255,0.14)', fontSize: '10px' }}>{selected.localVideoLabel}</span>
                        </p>
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
                      {selected.youtubeId && !playing && (
                        <button
                          className="neon-button"
                          data-cursor-hover="true"
                          onClick={() => setPlaying(true)}
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}
                        >
                          <Play size={14} /> Play Video
                        </button>
                      )}
                      {selected.externalUrl && (
                        <a
                          href={selected.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="neon-button"
                          data-cursor-hover="true"
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', background: 'transparent', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.45)' }}
                        >
                          <Youtube size={14} /> Watch on YouTube
                        </a>
                      )}
                      {selected.driveUrl && !selected.youtubeId && (
                        <a
                          href={selected.driveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="neon-button"
                          data-cursor-hover="true"
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}
                        >
                          <Play size={14} /> View on Google Drive
                        </a>
                      )}
                      {!selected.externalUrl && !selected.youtubeId && !selected.isLocalVideo && (
                        <button
                          className="neon-button"
                          data-cursor-hover="true"
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', background: 'transparent', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.45)' }}
                        >
                          <ExternalLink size={14} /> Request Full Video
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <style>{`
                  @media (max-width: 640px) {
                    .modal-inner-layout { flex-direction: column !important; overflow-y: auto !important; }
                    .modal-inner-layout > div:first-child { flex: 0 0 auto !important; min-height: 220px !important; max-height: 240px !important; }
                    .modal-inner-layout > div:last-child { overflow-y: visible !important; border-left: none !important; border-top: 1px solid rgba(255,255,255,0.05) !important; padding: 20px 18px 20px !important; }
                  }
                `}</style>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        modalRoot
      )}

      {/* ── Add Clip Modal ── */}
      {modalRoot && isAddingClip && createPortal(
        <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative max-h-[92vh] overflow-y-auto">
              <button
                onClick={() => {
                  setIsAddingClip(false);
                  setMetaStatus(null);
                }}
                className="absolute top-5 right-5 text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-900 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2.5 mb-1">
                <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-500">
                  <Film size={16} />
                </div>
                <h3 className="text-lg font-bold text-white tracking-wide">Add New Clip to Catalog</h3>
              </div>
              <p className="text-xs text-neutral-400 mb-5">
                Paste any YouTube video link to automatically fetch the title, channel name, live views, and duration.
              </p>

              <div className="space-y-4">
                {/* YouTube URL with Auto-Fetch */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-neutral-300">YouTube URL or Video ID</label>
                    <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                      <Sparkles size={11} className="text-yellow-400" /> Auto-fetches live data
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={clipForm.youtubeUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setClipForm({ ...clipForm, youtubeUrl: val });
                        if (val.includes('youtu') || val.length === 11) {
                          handleAutoFetchClip(val);
                        }
                      }}
                      onPaste={(e) => {
                        const pasted = e.clipboardData.getData('text');
                        if (pasted) {
                          handleAutoFetchClip(pasted);
                        }
                      }}
                      placeholder="https://youtu.be/... or video ID"
                      className="flex-1 bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
                      autoFocus
                    />
                    <button
                      type="button"
                      disabled={isFetchingMeta}
                      onClick={() => handleAutoFetchClip()}
                      className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-neutral-700 shrink-0"
                    >
                      {isFetchingMeta ? (
                        <>
                          <Loader2 size={14} className="animate-spin text-red-500" />
                          <span>Fetching...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} className="text-yellow-400" />
                          <span>Auto-Fetch</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isFetchingMeta && (
                    <p className="text-[11px] text-yellow-400 flex items-center gap-1.5 mt-2 animate-pulse">
                      <Loader2 size={12} className="animate-spin" />
                      <span>Fetching title, channel & live views from YouTube...</span>
                    </p>
                  )}
                  {!isFetchingMeta && metaStatus && (
                    <p
                      className={`text-[11px] flex items-center gap-1.5 mt-2 ${
                        metaStatus.type === 'success' ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {metaStatus.type === 'success' ? <Check size={12} /> : null}
                      <span>{metaStatus.msg}</span>
                    </p>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Clip Title</label>
                  <input
                    type="text"
                    value={clipForm.title}
                    onChange={(e) => setClipForm({ ...clipForm, title: e.target.value })}
                    placeholder="e.g. 100 MPH Chase — Speeding Ticket Spirals"
                    className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                {/* Channel & Category */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">Channel / Client</label>
                    <input
                      type="text"
                      value={clipForm.channel}
                      onChange={(e) => setClipForm({ ...clipForm, channel: e.target.value })}
                      placeholder="e.g. CBC Bodycam"
                      className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">Category</label>
                    <select
                      value={clipForm.category}
                      onChange={(e) => setClipForm({ ...clipForm, category: e.target.value as ProjectCategory })}
                      className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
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
                    <label className="block text-xs font-medium text-neutral-300 mb-1">Live Views</label>
                    <input
                      type="text"
                      value={clipForm.views}
                      onChange={(e) => setClipForm({ ...clipForm, views: e.target.value })}
                      placeholder="e.g. 2.8M"
                      className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">Duration</label>
                    <input
                      type="text"
                      value={clipForm.duration}
                      onChange={(e) => setClipForm({ ...clipForm, duration: e.target.value })}
                      placeholder="e.g. 17:43"
                      className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Description / Summary</label>
                  <textarea
                    rows={2}
                    value={clipForm.description}
                    onChange={(e) => setClipForm({ ...clipForm, description: e.target.value })}
                    placeholder="Brief description of the edit and footage..."
                    className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none resize-none transition-colors"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={clipForm.tags}
                    onChange={(e) => setClipForm({ ...clipForm, tags: e.target.value })}
                    placeholder="Bodycam, High Pursuit, 4K Remaster"
                    className="w-full bg-black/80 border border-neutral-800 focus:border-red-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none transition-colors"
                  />
                </div>

                {/* Footer buttons */}
                <div className="pt-3 flex justify-end gap-2.5 border-t border-neutral-900">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingClip(false);
                      setMetaStatus(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs text-neutral-300 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ytIdVal = extractYoutubeId(clipForm.youtubeUrl);
                      if (!ytIdVal || !clipForm.title) {
                        alert('Please provide a valid YouTube link and clip title.');
                        return;
                      }
                      const tagList = clipForm.tags
                        .split(',')
                        .map(t => t.trim())
                        .filter(Boolean);

                      addProject({
                        title: clipForm.title,
                        category: clipForm.category,
                        channel: clipForm.channel || 'Studio Project',
                        youtubeId: ytIdVal,
                        externalUrl: clipForm.youtubeUrl.startsWith('http')
                          ? clipForm.youtubeUrl
                          : `https://youtu.be/${ytIdVal}`,
                        description: clipForm.description,
                        views: clipForm.views || '1.0M',
                        duration: clipForm.duration || '15:00',
                        tags: tagList,
                        thumbnail: getYoutubeThumb(ytIdVal),
                      });

                      showToast(`Clip "${clipForm.title}" added to catalog!`);
                      setIsAddingClip(false);
                      setMetaStatus(null);
                    }}
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-all shadow-[0_0_16px_rgba(242,31,12,0.4)]"
                  >
                    Save Clip
                  </button>
                </div>
              </div>
            </div>
          </div>,
          modalRoot
        )}

        {/* Toast */}
        {modalRoot && toastMessage && createPortal(
          <div className="fixed bottom-6 right-6 z-[99999] bg-neutral-900 border border-red-500/40 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-medium animate-bounce">
            <Check size={14} className="text-emerald-400" />
            <span>{toastMessage}</span>
          </div>,
          modalRoot
        )}
      </div>
    );
  };

export default Works;