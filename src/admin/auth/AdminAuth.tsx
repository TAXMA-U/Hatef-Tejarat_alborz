import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AdminRoleId, AdminSession } from '../types';
import { adminAccounts } from '../data/mockData';
import { can as canCheck, isOwner } from '../rbac';
import type { PermissionAction, PermissionModule } from '../types';

const SESSION_KEY = 'hatef-admin-session-v1';

type AuthContextValue = {
  session: AdminSession | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
  switchRole: (roleId: AdminRoleId) => void;
  can: (module: PermissionModule, action: PermissionAction) => boolean;
  owner: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function loadSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(() => loadSession());

  useEffect(() => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      void 0;
    }
  }, [session]);

  const signIn = useCallback(async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 700));
    const match = adminAccounts.find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.status === 'active'
    );
    if (!match || password.length < 4) {
      return { ok: false, error: 'Invalid credentials. This is a frontend demo sign-in.' };
    }
    setSession({
      adminId: match.id,
      fullName: match.fullName,
      email: match.email,
      roleId: match.roleId,
    });
    return { ok: true };
  }, []);

  const signOut = useCallback(() => setSession(null), []);

  const switchRole = useCallback((roleId: AdminRoleId) => {
    setSession((prev) => (prev ? { ...prev, roleId } : prev));
  }, []);

  const can = useCallback(
    (module: PermissionModule, action: PermissionAction) =>
      session ? canCheck(session.roleId, module, action) : false,
    [session]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      signIn,
      signOut,
      switchRole,
      can,
      owner: session ? isOwner(session.roleId) : false,
    }),
    [session, signIn, signOut, switchRole, can]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}