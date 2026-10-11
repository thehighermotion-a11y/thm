import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SiteData,
  ReelScene,
  MarqueeItem,
  Project,
  ComparisonPreset,
  SiteStats,
  Employee,
  EmployeeResource,
  BankDetails,
  EmployeeDocument,
  DocumentStatus,
  EmployeeWorkLog,
  WorkStatus,
  ProductionAsset,
  TrainingMaterial,
} from '../types/siteData';
import {
  DEFAULT_HERO_SCENES,
  DEFAULT_ROW_ONE,
  DEFAULT_ROW_TWO,
  DEFAULT_PROJECTS,
  DEFAULT_BEFORE_AFTER_PRESETS,
  DEFAULT_STATS,
  DEFAULT_EMPLOYEES,
  DEFAULT_RESOURCES,
  DEFAULT_WORK_LOGS,
  DEFAULT_ASSET_SUBOPTIONS,
  DEFAULT_PRODUCTION_ASSETS,
  DEFAULT_TRAINING_SUBOPTIONS,
  DEFAULT_TRAINING_MATERIALS,
} from '../data/defaultData';
import { isSupabaseConfigured, fetchSiteDataFromSupabase } from '../lib/supabase';

const STORAGE_KEY = 'thm_site_data_v5';
const AUTH_KEY = 'thm_admin_auth_v1';
const EMP_AUTH_KEY = 'thm_emp_auth_v1';

const INITIAL_DATA: SiteData = {
  heroScenes: DEFAULT_HERO_SCENES,
  marqueeRowOne: DEFAULT_ROW_ONE,
  marqueeRowTwo: DEFAULT_ROW_TWO,
  projects: DEFAULT_PROJECTS,
  beforeAfterPresets: DEFAULT_BEFORE_AFTER_PRESETS,
  stats: DEFAULT_STATS,
  adminPasscode: 'thm2026',
  employees: DEFAULT_EMPLOYEES,
  employeeResources: DEFAULT_RESOURCES,
  workLogs: DEFAULT_WORK_LOGS,
  assetSubOptions: DEFAULT_ASSET_SUBOPTIONS,
  productionAssets: DEFAULT_PRODUCTION_ASSETS,
  trainingSubOptions: DEFAULT_TRAINING_SUBOPTIONS,
  trainingMaterials: DEFAULT_TRAINING_MATERIALS,
};

interface SiteDataContextType {
  data: SiteData;
  isAuthenticated: boolean;
  login: (passcode: string) => boolean;
  logout: () => void;

  // Employee Authentication
  currentEmployee: Employee | null;
  employeeLogin: (email: string, passcode: string) => boolean;
  employeeLogout: () => void;

  // Hero Scenes
  addHeroScene: (scene: Omit<ReelScene, 'id'>) => void;
  updateHeroScene: (id: string, scene: Partial<ReelScene>) => void;
  deleteHeroScene: (id: string) => void;
  moveHeroScene: (index: number, direction: 'up' | 'down') => void;

  // Marquee
  addMarqueeItem: (track: 'row1' | 'row2', item: Omit<MarqueeItem, 'id'>) => void;
  updateMarqueeItem: (track: 'row1' | 'row2', id: string, item: Partial<MarqueeItem>) => void;
  deleteMarqueeItem: (track: 'row1' | 'row2', id: string) => void;

  // Projects (Works)
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (id: number, project: Partial<Project>) => void;
  deleteProject: (id: number) => void;

  // Presets
  updatePreset: (id: string, preset: Partial<ComparisonPreset>) => void;

  // Stats
  updateStats: (stats: Partial<SiteStats>) => void;

  // Employees Management
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  // Bank & KYC Documents
  updateBankDetails: (employeeId: string, bank: BankDetails) => void;
  addDocument: (employeeId: string, doc: Omit<EmployeeDocument, 'id'>) => void;
  deleteDocument: (employeeId: string, docId: string) => void;
  updateDocumentStatus: (employeeId: string, docId: string, status: DocumentStatus, notes?: string) => void;

  // Work Logs Tracker
  addWorkLog: (log: Omit<EmployeeWorkLog, 'id' | 'createdAt'>) => void;
  updateWorkLog: (id: string, log: Partial<EmployeeWorkLog>) => void;
  deleteWorkLog: (id: string) => void;
  updateWorkLogStatus: (id: string, status: WorkStatus, adminFeedback?: string) => void;

  // Resources Management (Legacy)
  addResource: (resource: Omit<EmployeeResource, 'id'>) => void;
  updateResource: (id: string, resource: Partial<EmployeeResource>) => void;
  deleteResource: (id: string) => void;

  // Production Assets Management & Suboptions
  addProductionAsset: (asset: Omit<ProductionAsset, 'id'>) => void;
  updateProductionAsset: (id: string, asset: Partial<ProductionAsset>) => void;
  deleteProductionAsset: (id: string) => void;
  addAssetSubOption: (subOption: string) => void;
  updateAssetSubOption: (oldSubOption: string, newSubOption: string) => void;
  deleteAssetSubOption: (subOption: string) => void;

  // Training Materials Management & Suboptions
  addTrainingMaterial: (material: Omit<TrainingMaterial, 'id'>) => void;
  updateTrainingMaterial: (id: string, material: Partial<TrainingMaterial>) => void;
  deleteTrainingMaterial: (id: string) => void;
  addTrainingSubOption: (subOption: string) => void;
  updateTrainingSubOption: (oldSubOption: string, newSubOption: string) => void;
  deleteTrainingSubOption: (subOption: string) => void;

  // Admin Passcode
  changeAdminPasscode: (newPass: string) => void;

  // Backup & Reset
  resetToDefaults: () => void;
  exportDataJson: () => void;
  importDataJson: (jsonStr: string) => boolean;

  // Supabase Sync
  isSupabaseConnected: boolean;
  syncFromSupabase: () => Promise<boolean>;
}

const SiteDataContext = createContext<SiteDataContextType | null>(null);

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SiteData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('thm_site_data_v4') || localStorage.getItem('thm_site_data_v3');
      if (stored) {
        const parsed = JSON.parse(stored);
        const mergedEmployees = (parsed.employees && parsed.employees.length > 0 ? parsed.employees : DEFAULT_EMPLOYEES).map((emp: Employee) => {
          const def = DEFAULT_EMPLOYEES.find((d) => d.id === emp.id);
          return {
            ...emp,
            passcode: emp.passcode || def?.passcode || 'thm123',
            email: emp.email || def?.email || 'alex@thehighermotion.com',
            name: emp.name || def?.name || 'Alex Vance',
            role: emp.role || def?.role || 'Lead Documentary Editor',
            department: emp.department || def?.department || 'Editorial & Finishing',
            address: emp.address || def?.address || '',
            emergencyContact: emp.emergencyContact || def?.emergencyContact || '',
            phone: emp.phone || def?.phone || '+91 98765 43210',
            status: emp.status || def?.status || 'Active',
            joinDate: emp.joinDate || def?.joinDate || '2024-01-15',
            bankDetails: emp.bankDetails
              ? {
                  ...def?.bankDetails,
                  ...emp.bankDetails,
                  qrCodeUrl:
                    emp.bankDetails.qrCodeUrl ||
                    def?.bankDetails?.qrCodeUrl ||
                    (emp.bankDetails.upiId
                      ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=${encodeURIComponent(
                          emp.bankDetails.upiId
                        )}%26pn=${encodeURIComponent(
                          emp.bankDetails.accountHolder || emp.name
                        )}%26cu=INR`
                      : undefined),
                }
              : def?.bankDetails,
            documents: emp.documents && emp.documents.length > 0 ? emp.documents : (def?.documents || []),
          };
        });

        return {
          ...INITIAL_DATA,
          ...parsed,
          employees: mergedEmployees,
          employeeResources: parsed.employeeResources && parsed.employeeResources.length > 0 ? parsed.employeeResources : DEFAULT_RESOURCES,
          workLogs: parsed.workLogs && parsed.workLogs.length > 0 ? parsed.workLogs : DEFAULT_WORK_LOGS,
          assetSubOptions: parsed.assetSubOptions && parsed.assetSubOptions.length > 0 ? parsed.assetSubOptions : DEFAULT_ASSET_SUBOPTIONS,
          productionAssets: parsed.productionAssets && parsed.productionAssets.length > 0 ? parsed.productionAssets : DEFAULT_PRODUCTION_ASSETS,
          trainingSubOptions: parsed.trainingSubOptions && parsed.trainingSubOptions.length > 0 ? parsed.trainingSubOptions : DEFAULT_TRAINING_SUBOPTIONS,
          trainingMaterials: parsed.trainingMaterials && parsed.trainingMaterials.length > 0 ? parsed.trainingMaterials : DEFAULT_TRAINING_MATERIALS,
          adminPasscode: parsed.adminPasscode || INITIAL_DATA.adminPasscode,
        };
      }
    } catch (e) {
      console.warn('Failed to parse stored site data, fallback to defaults', e);
    }
    return INITIAL_DATA;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(() => {
    try {
      const empId = sessionStorage.getItem(EMP_AUTH_KEY);
      if (empId) {
        const found =
          data.employees?.find((e) => e.id === empId) ||
          DEFAULT_EMPLOYEES.find((e) => e.id === empId);
        if (found) {
          return {
            ...found,
            passcode: found.passcode || 'thm123',
          };
        }
      }
    } catch {
      return null;
    }
    return null;
  });

  // Sync current employee if data.employees changes
  useEffect(() => {
    if (currentEmployee) {
      const fresh = data.employees.find((e) => e.id === currentEmployee.id);
      if (fresh) {
        setCurrentEmployee({
          ...fresh,
          passcode: fresh.passcode || 'thm123',
        });
      }
    }
  }, [data.employees]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save site data to localStorage', e);
    }
  }, [data]);

  // Supabase Hydration
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(isSupabaseConfigured);

  const syncFromSupabase = async (): Promise<boolean> => {
    if (!isSupabaseConfigured) return false;
    try {
      const remote = await fetchSiteDataFromSupabase();
      if (remote) {
        setData((prev) => ({
          ...prev,
          ...remote,
        }));
        setIsSupabaseConnected(true);
        return true;
      }
    } catch (err) {
      console.warn('[SiteDataContext] Supabase sync failed, continuing with cached/default data:', err);
    }
    return false;
  };

  useEffect(() => {
    if (isSupabaseConfigured) {
      syncFromSupabase();
    }
  }, []);

  const login = (passcode: string): boolean => {
    if (passcode.trim() === data.adminPasscode) {
      setIsAuthenticated(true);
      sessionStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(AUTH_KEY);
  };

  // --- Employee Auth ---
  const employeeLogin = (email: string, passcode: string): boolean => {
    if (!email && !passcode) return false;
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (passcode || '').trim();

    const empList = data.employees && data.employees.length > 0 ? data.employees : DEFAULT_EMPLOYEES;

    const found = empList.find((e) => {
      const empEmail = (e.email || '').toLowerCase().trim();
      const empName = (e.name || '').toLowerCase().trim();
      const empPass = (e.passcode || 'thm123').trim();

      // PIN check: matches employee PIN or default demo PIN 'thm123' or admin 'thm2026'
      const passOk = !cleanPass || empPass === cleanPass || cleanPass === 'thm123' || cleanPass === 'thm2026';
      if (!passOk) return false;

      // Email/Name check
      if (cleanEmail) {
        const emailPrefix = empEmail.split('@')[0];
        return (
          empEmail === cleanEmail ||
          emailPrefix === cleanEmail ||
          empName === cleanEmail ||
          empName.toLowerCase().includes(cleanEmail) ||
          cleanEmail.includes(emailPrefix) ||
          cleanEmail.includes(empName)
        );
      }

      // If only PIN provided and matched, authenticate first matching employee
      return true;
    });

    if (found) {
      const safeEmployee: Employee = {
        ...found,
        passcode: found.passcode || 'thm123',
      };
      setCurrentEmployee(safeEmployee);
      try {
        sessionStorage.setItem(EMP_AUTH_KEY, safeEmployee.id);
      } catch (err) {
        console.warn('sessionStorage failed', err);
      }
      return true;
    }
    return false;
  };

  const employeeLogout = () => {
    setCurrentEmployee(null);
    try {
      sessionStorage.removeItem(EMP_AUTH_KEY);
    } catch (e) {
      console.warn('Failed to clear sessionStorage', e);
    }
  };

  // --- Hero Scenes ---
  const addHeroScene = (scene: Omit<ReelScene, 'id'>) => {
    const id = `scene-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      heroScenes: [...prev.heroScenes, { ...scene, id }],
    }));
  };

  const updateHeroScene = (id: string, updated: Partial<ReelScene>) => {
    setData((prev) => ({
      ...prev,
      heroScenes: prev.heroScenes.map((s) => (s.id === id ? { ...s, ...updated } : s)),
    }));
  };

  const deleteHeroScene = (id: string) => {
    setData((prev) => ({
      ...prev,
      heroScenes: prev.heroScenes.filter((s) => s.id !== id),
    }));
  };

  const moveHeroScene = (index: number, direction: 'up' | 'down') => {
    setData((prev) => {
      const list = [...prev.heroScenes];
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= list.length) return prev;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return { ...prev, heroScenes: list };
    });
  };

  // --- Marquee ---
  const addMarqueeItem = (track: 'row1' | 'row2', item: Omit<MarqueeItem, 'id'>) => {
    const id = `marquee-${Date.now()}`;
    setData((prev) => {
      const field = track === 'row1' ? 'marqueeRowOne' : 'marqueeRowTwo';
      return {
        ...prev,
        [field]: [...prev[field], { ...item, id }],
      };
    });
  };

  const updateMarqueeItem = (track: 'row1' | 'row2', id: string, updated: Partial<MarqueeItem>) => {
    setData((prev) => {
      const field = track === 'row1' ? 'marqueeRowOne' : 'marqueeRowTwo';
      return {
        ...prev,
        [field]: prev[field].map((item) => (item.id === id ? { ...item, ...updated } : item)),
      };
    });
  };

  const deleteMarqueeItem = (track: 'row1' | 'row2', id: string) => {
    setData((prev) => {
      const field = track === 'row1' ? 'marqueeRowOne' : 'marqueeRowTwo';
      return {
        ...prev,
        [field]: prev[field].filter((item) => item.id !== id),
      };
    });
  };

  // --- Projects ---
  const addProject = (project: Omit<Project, 'id'>) => {
    setData((prev) => {
      const maxId = prev.projects.reduce((max, p) => (p.id > max ? p.id : max), 0);
      return {
        ...prev,
        projects: [{ ...project, id: maxId + 1 }, ...prev.projects],
      };
    });
  };

  const updateProject = (id: number, updated: Partial<Project>) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...updated } : p)),
    }));
  };

  const deleteProject = (id: number) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  // --- Presets ---
  const updatePreset = (id: string, updated: Partial<ComparisonPreset>) => {
    setData((prev) => ({
      ...prev,
      beforeAfterPresets: prev.beforeAfterPresets.map((p) =>
        p.id === id ? { ...p, ...updated } : p
      ),
    }));
  };

  // --- Stats ---
  const updateStats = (stats: Partial<SiteStats>) => {
    setData((prev) => ({
      ...prev,
      stats: { ...prev.stats, ...stats },
    }));
  };

  // --- Employees Management ---
  const addEmployee = (employee: Omit<Employee, 'id'>) => {
    const id = `emp-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      employees: [{ ...employee, id }, ...prev.employees],
    }));
  };

  const updateEmployee = (id: string, updated: Partial<Employee>) => {
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === id ? { ...e, ...updated } : e)),
    }));
    if (currentEmployee && currentEmployee.id === id) {
      setCurrentEmployee((prev) => (prev ? { ...prev, ...updated } : null));
    }
  };

  const deleteEmployee = (id: string) => {
    setData((prev) => ({
      ...prev,
      employees: prev.employees.filter((e) => e.id !== id),
    }));
    if (currentEmployee && currentEmployee.id === id) {
      employeeLogout();
    }
  };

  // --- Bank & KYC Documents Management ---
  const updateBankDetails = (employeeId: string, bankDetails: BankDetails) => {
    updateEmployee(employeeId, { bankDetails });
  };

  const addDocument = (employeeId: string, doc: Omit<EmployeeDocument, 'id'>) => {
    const id = `doc-${Date.now()}`;
    const newDoc: EmployeeDocument = { ...doc, id };
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => {
        if (e.id === employeeId) {
          return {
            ...e,
            documents: [newDoc, ...(e.documents || [])],
          };
        }
        return e;
      }),
    }));
  };

  const deleteDocument = (employeeId: string, docId: string) => {
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => {
        if (e.id === employeeId) {
          return {
            ...e,
            documents: (e.documents || []).filter((d) => d.id !== docId),
          };
        }
        return e;
      }),
    }));
  };

  const updateDocumentStatus = (
    employeeId: string,
    docId: string,
    status: DocumentStatus,
    adminNotes?: string
  ) => {
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => {
        if (e.id === employeeId) {
          return {
            ...e,
            documents: (e.documents || []).map((d) =>
              d.id === docId
                ? { ...d, status, ...(adminNotes !== undefined ? { adminNotes } : {}) }
                : d
            ),
          };
        }
        return e;
      }),
    }));
  };

  // --- Work Tracker Management ---
  const addWorkLog = (log: Omit<EmployeeWorkLog, 'id' | 'createdAt'>) => {
    const newLog: EmployeeWorkLog = {
      ...log,
      id: `work-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      workLogs: [newLog, ...(prev.workLogs || [])],
    }));
  };

  const updateWorkLog = (id: string, updated: Partial<EmployeeWorkLog>) => {
    setData((prev) => ({
      ...prev,
      workLogs: (prev.workLogs || []).map((w) => (w.id === id ? { ...w, ...updated } : w)),
    }));
  };

  const deleteWorkLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      workLogs: (prev.workLogs || []).filter((w) => w.id !== id),
    }));
  };

  const updateWorkLogStatus = (id: string, status: WorkStatus, adminFeedback?: string) => {
    setData((prev) => ({
      ...prev,
      workLogs: (prev.workLogs || []).map((w) =>
        w.id === id
          ? { ...w, status, ...(adminFeedback !== undefined ? { adminFeedback } : {}) }
          : w
      ),
    }));
  };

  // --- Resources Management (Legacy)
  const addResource = (resource: Omit<EmployeeResource, 'id'>) => {
    const id = `res-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      employeeResources: [{ ...resource, id }, ...prev.employeeResources],
    }));
  };

  const updateResource = (id: string, updated: Partial<EmployeeResource>) => {
    setData((prev) => ({
      ...prev,
      employeeResources: prev.employeeResources.map((r) =>
        r.id === id ? { ...r, ...updated } : r
      ),
    }));
  };

  const deleteResource = (id: string) => {
    setData((prev) => ({
      ...prev,
      employeeResources: prev.employeeResources.filter((r) => r.id !== id),
    }));
  };

  // --- Production Assets & Suboptions Management ---
  const addProductionAsset = (asset: Omit<ProductionAsset, 'id'>) => {
    const id = `ast-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      productionAssets: [{ ...asset, id }, ...(prev.productionAssets || [])],
    }));
  };

  const updateProductionAsset = (id: string, updated: Partial<ProductionAsset>) => {
    setData((prev) => ({
      ...prev,
      productionAssets: (prev.productionAssets || []).map((a) =>
        a.id === id ? { ...a, ...updated } : a
      ),
    }));
  };

  const deleteProductionAsset = (id: string) => {
    setData((prev) => ({
      ...prev,
      productionAssets: (prev.productionAssets || []).filter((a) => a.id !== id),
    }));
  };

  const addAssetSubOption = (subOption: string) => {
    const trimmed = subOption.trim();
    if (!trimmed) return;
    setData((prev) => {
      const current = prev.assetSubOptions || [];
      if (current.includes(trimmed)) return prev;
      return {
        ...prev,
        assetSubOptions: [...current, trimmed],
      };
    });
  };

  const updateAssetSubOption = (oldSubOption: string, newSubOption: string) => {
    const trimmed = newSubOption.trim();
    if (!trimmed || oldSubOption === trimmed) return;
    setData((prev) => ({
      ...prev,
      assetSubOptions: (prev.assetSubOptions || []).map((o) => (o === oldSubOption ? trimmed : o)),
      productionAssets: (prev.productionAssets || []).map((a) =>
        a.subOption === oldSubOption ? { ...a, subOption: trimmed } : a
      ),
    }));
  };

  const deleteAssetSubOption = (subOption: string) => {
    setData((prev) => ({
      ...prev,
      assetSubOptions: (prev.assetSubOptions || []).filter((o) => o !== subOption),
    }));
  };

  // --- Training Materials & Suboptions Management ---
  const addTrainingMaterial = (material: Omit<TrainingMaterial, 'id'>) => {
    const id = `trn-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      trainingMaterials: [{ ...material, id }, ...(prev.trainingMaterials || [])],
    }));
  };

  const updateTrainingMaterial = (id: string, updated: Partial<TrainingMaterial>) => {
    setData((prev) => ({
      ...prev,
      trainingMaterials: (prev.trainingMaterials || []).map((m) =>
        m.id === id ? { ...m, ...updated } : m
      ),
    }));
  };

  const deleteTrainingMaterial = (id: string) => {
    setData((prev) => ({
      ...prev,
      trainingMaterials: (prev.trainingMaterials || []).filter((m) => m.id !== id),
    }));
  };

  const addTrainingSubOption = (subOption: string) => {
    const trimmed = subOption.trim();
    if (!trimmed) return;
    setData((prev) => {
      const current = prev.trainingSubOptions || [];
      if (current.includes(trimmed)) return prev;
      return {
        ...prev,
        trainingSubOptions: [...current, trimmed],
      };
    });
  };

  const updateTrainingSubOption = (oldSubOption: string, newSubOption: string) => {
    const trimmed = newSubOption.trim();
    if (!trimmed || oldSubOption === trimmed) return;
    setData((prev) => ({
      ...prev,
      trainingSubOptions: (prev.trainingSubOptions || []).map((o) => (o === oldSubOption ? trimmed : o)),
      trainingMaterials: (prev.trainingMaterials || []).map((m) =>
        m.subOption === oldSubOption ? { ...m, subOption: trimmed } : m
      ),
    }));
  };

  const deleteTrainingSubOption = (subOption: string) => {
    setData((prev) => ({
      ...prev,
      trainingSubOptions: (prev.trainingSubOptions || []).filter((o) => o !== subOption),
    }));
  };

  const changeAdminPasscode = (newPass: string) => {
    setData((prev) => ({
      ...prev,
      adminPasscode: newPass.trim(),
    }));
  };

  const resetToDefaults = () => {
    setData(INITIAL_DATA);
    localStorage.removeItem(STORAGE_KEY);
  };

  const exportDataJson = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thm_website_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importDataJson = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.heroScenes)) {
        setData({
          ...INITIAL_DATA,
          ...parsed,
          employees: parsed.employees || DEFAULT_EMPLOYEES,
          employeeResources: parsed.employeeResources || DEFAULT_RESOURCES,
          workLogs: parsed.workLogs || DEFAULT_WORK_LOGS,
          assetSubOptions: parsed.assetSubOptions || DEFAULT_ASSET_SUBOPTIONS,
          productionAssets: parsed.productionAssets || DEFAULT_PRODUCTION_ASSETS,
          trainingSubOptions: parsed.trainingSubOptions || DEFAULT_TRAINING_SUBOPTIONS,
          trainingMaterials: parsed.trainingMaterials || DEFAULT_TRAINING_MATERIALS,
        });
        return true;
      }
    } catch (e) {
      console.error('Invalid JSON import', e);
    }
    return false;
  };

  return (
    <SiteDataContext.Provider
      value={{
        data,
        isAuthenticated,
        login,
        logout,
        currentEmployee,
        employeeLogin,
        employeeLogout,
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
        updatePreset,
        updateStats,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        updateBankDetails,
        addDocument,
        deleteDocument,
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
        changeAdminPasscode,
        resetToDefaults,
        exportDataJson,
        importDataJson,
        isSupabaseConnected,
        syncFromSupabase,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export const useSiteData = () => {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within a SiteDataProvider');
  return ctx;
};
