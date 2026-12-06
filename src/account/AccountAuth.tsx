import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAdminStore, newId } from '@/admin/store/AdminStore';
import type { BusinessRole, Locale, UserRecord } from '@/admin/types';

const SESSION_KEY = 'hatef-user-session-v1';

type SignUpInput = {
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  country?: string;
  businessRole: BusinessRole;
  preferredLanguage?: Locale;
};

type AccountContextValue = {
  currentUserId: string | null;
  currentUser: UserRecord | null;
  signIn: (userId: string) => void;
  signInByEmail: (email: string) => UserRecord | null;
  signUp: (input: SignUpInput) => UserRecord;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<UserRecord, 'fullName' | 'phone' | 'country' | 'companyName' | 'preferredLanguage'>>) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

function loadSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function persistSession(id: string | null): void {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    void 0;
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const store = useAdminStore();
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadSession());

  useEffect(() => {
    persistSession(currentUserId);
  }, [currentUserId]);

  const currentUser = useMemo(
    () => store.users.find((u) => u.id === currentUserId) ?? null,
    [store.users, currentUserId]
  );

  const value = useMemo<AccountContextValue>(() => {
    const signIn = (userId: string) => {
      setCurrentUserId(userId);
      store.setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, lastLogin: new Date().toISOString() } : u)));
    };

    const signInByEmail = (email: string): UserRecord | null => {
      const match = store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.accountStatus === 'active');
      if (!match) return null;
      signIn(match.id);
      return match;
    };

    const signUp = (input: SignUpInput): UserRecord => {
      const record: UserRecord = {
        id: newId('usr'),
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        country: input.country?.trim() || '—',
        companyName: input.companyName?.trim() || undefined,
        businessRole: input.businessRole,
        preferredLanguage: input.preferredLanguage ?? 'en',
        registeredAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        verificationStatus: 'not_submitted',
        accountStatus: 'active',
        internalNotes: [],
      };
      store.setUsers((prev) => [record, ...prev]);
      store.addNotification({
        type: 'new_registration',
        title: 'New user registration',
        body: `${record.fullName} registered as ${record.businessRole === 'broker' ? 'Broker' : 'Principal Buyer'}.`,
        read: false,
        linkTo: `/admin/users/${record.id}`,
      });
      setCurrentUserId(record.id);
      return record;
    };

    const signOut = () => setCurrentUserId(null);

    const updateProfile: AccountContextValue['updateProfile'] = (patch) => {
      if (!currentUserId) return;
      store.setUsers((prev) => prev.map((u) => (u.id === currentUserId ? { ...u, ...patch } : u)));
    };

    return { currentUserId, currentUser, signIn, signInByEmail, signUp, signOut, updateProfile };
  }, [store, currentUserId, currentUser]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used within AccountProvider');
  return ctx;
}