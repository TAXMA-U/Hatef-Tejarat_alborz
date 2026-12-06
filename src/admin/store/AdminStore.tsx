import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  AdminAccount,
  AdminNotification,
  AnalyticsEvents,
  AuditLog,
  CategoryRecord,
  Company,
  GeneralSettings,
  Invitation,
  LandingPageContent,
  MediaAsset,
  ProductLabel,
  QuoteRequest,
  RequestStatus,
  SecuritySettings,
  SupportTicket,
  TicketStatus,
  TicketTopic,
  UserRecord,
  VerificationRecord,
} from '../types';
import type { AdminProduct } from '../types';
import {
  adminAccounts as seedAdmins,
  adminProducts as seedProducts,
  analyticsEvents as seedAnalytics,
  auditLogs as seedLogs,
  categoryRecords as seedCategories,
  companies as seedCompanies,
  generalSettings as seedGeneral,
  invitations as seedInvitations,
  landingPage as seedLanding,
  loginActivity as seedLogin,
  mediaAssets as seedMedia,
  notifications as seedNotifications,
  productLabels as seedLabels,
  quoteRequests as seedRequests,
  securitySettings as seedSecurity,
  supportTickets as seedTickets,
  ticketTopics as seedTopics,
  users as seedUsers,
  verifications as seedVerifications,
} from '../data/mockData';

const STORAGE_KEY = 'hatef-admin-store-v1';

type PersistedState = {
  products: AdminProduct[];
  categories: CategoryRecord[];
  labels: ProductLabel[];
  companies: Company[];
  requests: QuoteRequest[];
  tickets: SupportTicket[];
  topics: TicketTopic[];
  invitations: Invitation[];
  users: UserRecord[];
  verifications: VerificationRecord[];
  admins: AdminAccount[];
  logs: AuditLog[];
  notifications: AdminNotification[];
  media: MediaAsset[];
  landing: LandingPageContent;
  general: GeneralSettings;
  security: SecuritySettings;
  analytics: AnalyticsEvents;
};

type StoreContextValue = PersistedState & {
  resetDemo: () => void;
  setProducts: (updater: (prev: AdminProduct[]) => AdminProduct[]) => void;
  setCategories: (updater: (prev: CategoryRecord[]) => CategoryRecord[]) => void;
  setLabels: (updater: (prev: ProductLabel[]) => ProductLabel[]) => void;
  setCompanies: (updater: (prev: Company[]) => Company[]) => void;
  setRequests: (updater: (prev: QuoteRequest[]) => QuoteRequest[]) => void;
  setTickets: (updater: (prev: SupportTicket[]) => SupportTicket[]) => void;
  setTopics: (updater: (prev: TicketTopic[]) => TicketTopic[]) => void;
  setInvitations: (updater: (prev: Invitation[]) => Invitation[]) => void;
  setUsers: (updater: (prev: UserRecord[]) => UserRecord[]) => void;
  setVerifications: (updater: (prev: VerificationRecord[]) => VerificationRecord[]) => void;
  setAdmins: (updater: (prev: AdminAccount[]) => AdminAccount[]) => void;
  setNotifications: (updater: (prev: AdminNotification[]) => AdminNotification[]) => void;
  setMedia: (updater: (prev: MediaAsset[]) => MediaAsset[]) => void;
  setLanding: (updater: (prev: LandingPageContent) => LandingPageContent) => void;
  setGeneral: (updater: (prev: GeneralSettings) => GeneralSettings) => void;
  setSecurity: (updater: (prev: SecuritySettings) => SecuritySettings) => void;
  setAnalytics: (updater: (prev: AnalyticsEvents) => AnalyticsEvents) => void;
  addLog: (entry: Omit<AuditLog, 'id' | 'createdAt' | 'ip'>) => void;
  addNotification: (entry: Omit<AdminNotification, 'id' | 'createdAt'>) => void;
  updateRequestStatus: (id: string, status: RequestStatus, adminId: string, note?: string) => void;
  updateTicketStatus: (id: string, status: TicketStatus) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function seedState(): PersistedState {
  return {
    products: seedProducts,
    categories: seedCategories,
    labels: seedLabels,
    companies: seedCompanies,
    requests: seedRequests,
    tickets: seedTickets,
    topics: seedTopics,
    invitations: seedInvitations,
    users: seedUsers,
    verifications: seedVerifications,
    admins: seedAdmins,
    logs: seedLogs,
    notifications: seedNotifications,
    media: seedMedia,
    landing: seedLanding,
    general: seedGeneral,
    security: seedSecurity,
    analytics: seedAnalytics,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...seedState(), ...parsed };
  } catch {
    return seedState();
  }
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      void 0;
    }
  }, [state]);

  const value = useMemo<StoreContextValue>(() => {
    const setField =
      <K extends keyof PersistedState>(key: K) =>
      (updater: (prev: PersistedState[K]) => PersistedState[K]) =>
        setState((prev) => ({ ...prev, [key]: updater(prev[key]) }));

    return {
      ...state,
      resetDemo: () => setState(seedState()),
      setProducts: setField('products'),
      setCategories: setField('categories'),
      setLabels: setField('labels'),
      setCompanies: setField('companies'),
      setRequests: setField('requests'),
      setTickets: setField('tickets'),
      setTopics: setField('topics'),
      setInvitations: setField('invitations'),
      setUsers: setField('users'),
      setVerifications: setField('verifications'),
      setAdmins: setField('admins'),
      setNotifications: setField('notifications'),
      setMedia: setField('media'),
      setLanding: setField('landing'),
      setGeneral: setField('general'),
      setSecurity: setField('security'),
      setAnalytics: setField('analytics'),
      addLog: (entry) =>
        setState((prev) => ({
          ...prev,
          logs: [
            { ...entry, id: uid('log'), createdAt: new Date().toISOString(), ip: '127.0.0.1' },
            ...prev.logs,
          ],
        })),
      addNotification: (entry) =>
        setState((prev) => ({
          ...prev,
          notifications: [{ ...entry, id: uid('ntf'), createdAt: new Date().toISOString() }, ...prev.notifications],
        })),
      updateRequestStatus: (id, status, adminId, note) =>
        setState((prev) => ({
          ...prev,
          requests: prev.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status,
                  assignedAdminId: r.assignedAdminId ?? adminId,
                  statusHistory: [
                    ...r.statusHistory,
                    { id: uid('h'), status, adminId, createdAt: new Date().toISOString(), note },
                  ],
                }
              : r
          ),
        })),
      updateTicketStatus: (id, status) =>
        setState((prev) => ({
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
          ),
        })),
      markNotificationRead: (id) =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllNotificationsRead: () =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => ({ ...n, read: true })),
        })),
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAdminStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAdminStore must be used within AdminStoreProvider');
  return ctx;
}

export const newId = uid;
export { seedLogin };