export interface ReelScene {
  id: string;
  youtubeId: string;
  title: string;
  client: string;
  views: string;
  category: string;
  startSec?: number;
}

export interface MarqueeItem {
  id: string;
  youtubeId: string;
  title: string;
  category: string;
  channel: string;
  views: string;
  duration: string;
}

export type ProjectCategory =
  | 'All'
  | 'True Crime'
  | 'Bodycam'
  | 'Courtroom'
  | 'Tech'
  | 'Podcast'
  | 'Animation'
  | 'Commercial';

export interface Project {
  id: number;
  title: string;
  category: ProjectCategory;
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

export interface ComparisonPreset {
  id: string;
  name: string;
  subtitle: string;
  youtubeId: string;
  rawLabel: string;
  masterLabel: string;
  improvements: string[];
}

export interface SiteStats {
  projectsCount: number;
  clientsCount: number;
  totalViews: string;
  subscribersReach: string;
}

export interface BankDetails {
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  accountType: 'Savings' | 'Current';
  upiId?: string;
  qrCodeUrl?: string;
}

export type DocumentType =
  | 'ID Proof'
  | 'Tax ID / PAN'
  | 'Offer Letter / Contract'
  | 'Experience Certificate'
  | 'Portfolio / Resume'
  | 'Other';

export type DocumentStatus = 'Pending Verification' | 'Verified' | 'Action Required';

export interface EmployeeDocument {
  id: string;
  title: string;
  type: DocumentType;
  fileName: string;
  fileSize?: string;
  fileUrl?: string;
  uploadDate: string;
  status: DocumentStatus;
  adminNotes?: string;
}

export type WorkCategory =
  | 'Editorial'
  | 'Color Grading'
  | 'VFX / Comp'
  | 'Sound Design'
  | 'Motion Graphics'
  | '3D / CGI'
  | 'QC / Delivery';

export type WorkStatus = 'In Progress' | 'Submitted for Review' | 'Approved' | 'Revisions Requested';

export interface EmployeeWorkLog {
  id: string;
  employeeId: string;
  employeeName: string;
  projectTitle: string;
  taskDescription: string;
  category: WorkCategory;
  hoursSpent: number;
  date: string;
  deliverableUrl?: string;
  status: WorkStatus;
  adminFeedback?: string;
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  passcode: string;
  role: string;
  department?: string;
  joinDate: string;
  status: 'Active' | 'Onboarding' | 'Leave';
  phone?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  notes?: string;
  bankDetails?: BankDetails;
  documents?: EmployeeDocument[];
}

export type ResourceCategory = 'Files' | 'Assets' | 'Templates' | 'Training';

export interface EmployeeResource {
  id: string;
  title: string;
  category: ResourceCategory;
  description: string;
  url: string;
  fileType?: string;
  size?: string;
  addedDate: string;
}

export interface ProductionAsset {
  id: string;
  title: string;
  subOption: string;
  description: string;
  url: string;
  fileType?: string;
  size?: string;
  version?: string;
  addedDate: string;
  thumbnail?: string;
}

export interface TrainingMaterial {
  id: string;
  title: string;
  subOption: string;
  description: string;
  url: string;
  videoUrl?: string;
  duration?: string;
  level?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Masterclass';
  instructor?: string;
  fileType?: string;
  size?: string;
  addedDate: string;
}

export interface SiteData {
  heroScenes: ReelScene[];
  marqueeRowOne: MarqueeItem[];
  marqueeRowTwo: MarqueeItem[];
  projects: Project[];
  beforeAfterPresets: ComparisonPreset[];
  stats: SiteStats;
  adminPasscode: string;
  employees: Employee[];
  employeeResources: EmployeeResource[];
  workLogs: EmployeeWorkLog[];
  assetSubOptions: string[];
  productionAssets: ProductionAsset[];
  trainingSubOptions: string[];
  trainingMaterials: TrainingMaterial[];
}

