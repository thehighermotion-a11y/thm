import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';
import {
  SiteData,
  Project,
  ProjectCategory,
  ReelScene,
  MarqueeItem,
  ComparisonPreset,
  Employee,
  BankDetails,
  EmployeeWorkLog,
  WorkCategory,
  WorkStatus,
  EmployeeResource,
  ResourceCategory,
  ProductionAsset,
  TrainingMaterial,
  EmployeeDocument,
  DocumentType,
  DocumentStatus,
} from '../types/siteData';

interface AppEnv {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
}

const env = (import.meta.env as unknown) as AppEnv;

// Read environment variables (supports Vite VITE_ and Next.js NEXT_PUBLIC_ formats)
const supabaseUrl = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey =
  env.VITE_SUPABASE_ANON_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

// Create single Supabase client instance
export const supabase = createClient<Database>(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);

// ==============================================================================
// TYPE CONVERTERS (DB Snake_Case <-> App CamelCase)
// ==============================================================================

export function projectFromRow(row: Database['public']['Tables']['projects']['Row']): Project {
  return {
    id: Number(row.id),
    title: row.title,
    category: row.category as ProjectCategory,
    tags: row.tags || [],
    description: row.description,
    thumbnail: row.thumbnail,
    youtubeId: row.youtube_id || undefined,
    externalUrl: row.external_url || undefined,
    isLocalVideo: row.is_local_video,
    localVideoLabel: row.local_video_label || undefined,
    driveUrl: row.drive_url || undefined,
    views: row.views || undefined,
    duration: row.duration || undefined,
    channel: row.channel || undefined,
  };
}

export function projectToRow(p: Project, sortOrder = 0): Database['public']['Tables']['projects']['Insert'] {
  return {
    id: p.id,
    title: p.title,
    category: p.category,
    tags: p.tags,
    description: p.description,
    thumbnail: p.thumbnail,
    youtube_id: p.youtubeId || null,
    external_url: p.externalUrl || null,
    is_local_video: Boolean(p.isLocalVideo),
    local_video_label: p.localVideoLabel || null,
    drive_url: p.driveUrl || null,
    views: p.views || null,
    duration: p.duration || null,
    channel: p.channel || null,
    sort_order: sortOrder,
  };
}

export function heroSceneFromRow(row: Database['public']['Tables']['hero_scenes']['Row']): ReelScene {
  return {
    id: row.id,
    youtubeId: row.youtube_id,
    title: row.title,
    client: row.client,
    views: row.views,
    category: row.category,
    startSec: row.start_sec,
  };
}

export function marqueeItemFromRow(row: Database['public']['Tables']['marquee_items']['Row']): MarqueeItem {
  return {
    id: row.id,
    youtubeId: row.youtube_id,
    title: row.title,
    category: row.category,
    channel: row.channel,
    views: row.views,
    duration: row.duration,
  };
}

export function presetFromRow(row: Database['public']['Tables']['comparison_presets']['Row']): ComparisonPreset {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    youtubeId: row.youtube_id,
    rawLabel: row.raw_label,
    masterLabel: row.master_label,
    improvements: row.improvements || [],
  };
}

export function employeeFromRow(
  row: Database['public']['Tables']['employees']['Row'],
  docs: EmployeeDocument[] = []
): Employee {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passcode: row.passcode,
    role: row.role,
    department: row.department || undefined,
    joinDate: row.join_date,
    status: row.status,
    phone: row.phone || undefined,
    address: row.address || undefined,
    emergencyContact: row.emergency_contact || undefined,
    emergencyPhone: row.emergency_phone || undefined,
    notes: row.notes || undefined,
    bankDetails: (row.bank_details as unknown as BankDetails) || undefined,
    documents: docs,
  };
}

export function documentFromRow(row: Database['public']['Tables']['employee_documents']['Row']): EmployeeDocument {
  return {
    id: row.id,
    title: row.title,
    type: row.type as DocumentType,
    fileName: row.file_name,
    fileSize: row.file_size || undefined,
    fileUrl: row.file_url || undefined,
    uploadDate: row.upload_date,
    status: row.status as DocumentStatus,
    adminNotes: row.admin_notes || undefined,
  };
}

export function workLogFromRow(row: Database['public']['Tables']['employee_work_logs']['Row']): EmployeeWorkLog {
  return {
    id: row.id,
    employeeId: row.employee_id,
    employeeName: row.employee_name,
    projectTitle: row.project_title,
    taskDescription: row.task_description,
    category: row.category as WorkCategory,
    hoursSpent: Number(row.hours_spent),
    date: row.date,
    deliverableUrl: row.deliverable_url || undefined,
    status: row.status as WorkStatus,
    adminFeedback: row.admin_feedback || undefined,
    createdAt: row.created_at,
  };
}

export function resourceFromRow(row: Database['public']['Tables']['employee_resources']['Row']): EmployeeResource {
  return {
    id: row.id,
    title: row.title,
    category: row.category as ResourceCategory,
    description: row.description,
    url: row.url,
    fileType: row.file_type || undefined,
    size: row.size || undefined,
    addedDate: row.added_date,
  };
}

export function productionAssetFromRow(row: Database['public']['Tables']['production_assets']['Row']): ProductionAsset {
  return {
    id: row.id,
    subOption: row.sub_option,
    title: row.title,
    description: row.description,
    url: row.url,
    fileType: row.file_type || undefined,
    size: row.size || undefined,
    version: row.version || undefined,
    thumbnail: row.thumbnail || undefined,
    addedDate: row.added_date,
  };
}

export function trainingMaterialFromRow(row: Database['public']['Tables']['training_materials']['Row']): TrainingMaterial {
  return {
    id: row.id,
    subOption: row.sub_option,
    title: row.title,
    description: row.description,
    url: row.url,
    videoUrl: row.video_url || undefined,
    duration: row.duration || undefined,
    level: (row.level as TrainingMaterial['level']) || undefined,
    instructor: row.instructor || undefined,
    fileType: row.file_type || undefined,
    size: row.size || undefined,
    addedDate: row.added_date,
  };
}

// ==============================================================================
// SERVICE APIS
// ==============================================================================

/**
 * Fetch all site data from Supabase tables
 */
export async function fetchSiteDataFromSupabase(): Promise<Partial<SiteData> | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const [
      settingsRes,
      heroRes,
      marqueeRes,
      projectsRes,
      presetsRes,
      employeesRes,
      docsRes,
      logsRes,
      resourcesRes,
      assetsRes,
      trainingRes,
      assetSubRes,
      trainingSubRes,
    ] = (await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('hero_scenes').select('*').order('sort_order', { ascending: true }),
      supabase.from('marquee_items').select('*').order('sort_order', { ascending: true }),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('comparison_presets').select('*').order('sort_order', { ascending: true }),
      supabase.from('employees').select('*').order('created_at', { ascending: true }),
      supabase.from('employee_documents').select('*'),
      supabase.from('employee_work_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('employee_resources').select('*').order('sort_order', { ascending: true }),
      supabase.from('production_assets').select('*').order('sort_order', { ascending: true }),
      supabase.from('training_materials').select('*').order('sort_order', { ascending: true }),
      supabase.from('asset_sub_options').select('name').order('sort_order', { ascending: true }),
      supabase.from('training_sub_options').select('name').order('sort_order', { ascending: true }),
    ])) as any[];

    // Build docs lookup by employee
    const docsByEmp: Record<string, EmployeeDocument[]> = {};
    if (docsRes.data) {
      docsRes.data.forEach((d) => {
        if (!docsByEmp[d.employee_id]) docsByEmp[d.employee_id] = [];
        docsByEmp[d.employee_id].push(documentFromRow(d));
      });
    }

    const result: Partial<SiteData> = {};

    if (settingsRes.data) {
      result.adminPasscode = settingsRes.data.admin_passcode;
      result.stats = {
        projectsCount: settingsRes.data.projects_count,
        clientsCount: settingsRes.data.clients_count,
        totalViews: settingsRes.data.total_views,
        subscribersReach: settingsRes.data.subscribers_reach,
      };
    }

    if (heroRes.data && heroRes.data.length > 0) {
      result.heroScenes = heroRes.data.map(heroSceneFromRow);
    }

    if (marqueeRes.data && marqueeRes.data.length > 0) {
      result.marqueeRowOne = marqueeRes.data.filter((m) => m.row_number === 1).map(marqueeItemFromRow);
      result.marqueeRowTwo = marqueeRes.data.filter((m) => m.row_number === 2).map(marqueeItemFromRow);
    }

    if (projectsRes.data && projectsRes.data.length > 0) {
      result.projects = projectsRes.data.map(projectFromRow);
    }

    if (presetsRes.data && presetsRes.data.length > 0) {
      result.beforeAfterPresets = presetsRes.data.map(presetFromRow);
    }

    if (employeesRes.data && employeesRes.data.length > 0) {
      result.employees = employeesRes.data.map((e) => employeeFromRow(e, docsByEmp[e.id] || []));
    }

    if (logsRes.data && logsRes.data.length > 0) {
      result.workLogs = logsRes.data.map(workLogFromRow);
    }

    if (resourcesRes.data && resourcesRes.data.length > 0) {
      result.employeeResources = resourcesRes.data.map(resourceFromRow);
    }

    if (assetsRes.data && assetsRes.data.length > 0) {
      result.productionAssets = assetsRes.data.map(productionAssetFromRow);
    }

    if (trainingRes.data && trainingRes.data.length > 0) {
      result.trainingMaterials = trainingRes.data.map(trainingMaterialFromRow);
    }

    if (assetSubRes.data && assetSubRes.data.length > 0) {
      result.assetSubOptions = assetSubRes.data.map((s) => s.name);
    }

    if (trainingSubRes.data && trainingSubRes.data.length > 0) {
      result.trainingSubOptions = trainingSubRes.data.map((s) => s.name);
    }

    return result;
  } catch (err) {
    console.warn('[Supabase] Failed to fetch data from Supabase:', err);
    return null;
  }
}

/**
 * Submit contact inquiry to Supabase
 */
export async function submitContactInquiry(inquiry: {
  name: string;
  email: string;
  company?: string;
  project?: string;
  budget?: string;
  message: string;
}): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  try {
    const { error } = await supabase.from('contact_inquiries').insert([inquiry as any]);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('[Supabase] Error saving contact inquiry:', err);
    return false;
  }
}

/**
 * Submit job application to Supabase
 */
export async function submitJobApplication(application: {
  role: string;
  name: string;
  email: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  age?: string;
  has_pc?: string;
  pc_specs?: string;
  youtube_channel?: string;
  games_anime?: string;
  portfolio?: string;
  questions?: string;
  application_date?: string;
}): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  try {
    const { error } = await supabase.from('job_applications').insert([application as any]);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('[Supabase] Error saving job application:', err);
    return false;
  }
}
