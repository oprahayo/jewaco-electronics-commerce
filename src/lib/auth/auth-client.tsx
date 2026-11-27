/**
 * BetterAuth Client + Jewaco Guards
 *
 * Exports:
 *  - authClient, signIn, signUp, signOut, useSession, useAuth
 *  - SessionProvider / AuthProvider (no-op wrappers for compatibility)
 *  - ProtectedRoute      — redirect to /login if not authenticated
 *  - RoleRoute           — redirect to / if role not allowed
 *  - AdminRoute          — shorthand for manager | super_admin
 *  - LogoutButton
 */

import { createAuthClient } from 'better-auth/react';
import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from "react-router";
import type { JewacoRole } from './auth';

// ── Client ────────────────────────────────────────────────────────────────────
export const authClient = createAuthClient({
  baseURL: ''
});
export const {
  signIn,
  signUp,
  signOut,
  useSession
} = authClient;
export const useAuth = useSession;

// ── Providers (compatibility stubs) ──────────────────────────────────────────
export function SessionProvider({
  children
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
export const AuthProvider = SessionProvider;

// ── Loading / timeout spinner ─────────────────────────────────────────────────
const SESSION_TIMEOUT_MS = 30_000;
function AuthLoading() {
  return <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" style={{
        borderWidth: 3
      }} />
        <p className="text-[13px] text-muted-foreground font-medium">Loading...</p>
      </div>
    </div>;
}
function AuthTimeout() {
  return <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background px-6">
      <p className="text-[14px] text-muted-foreground text-center">Session check timed out. Please try again.</p>
      <button onClick={() => window.location.reload()} className="px-5 py-2.5 bg-primary text-white text-[14px] font-semibold rounded-xl hover:bg-blue-700">
        Retry
      </button>
    </div>;
}

// ── ProtectedRoute ────────────────────────────────────────────────────────────
/**
 * Redirects unauthenticated users to /login.
 * Passes the current path as `state.from` so login can redirect back.
 */
export function ProtectedRoute({
  children
}: {
  children: ReactNode;
}) {
  const {
    data: session,
    isPending,
    error
  } = useSession();
  const location = useLocation();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (!isPending) return;
    const t = setTimeout(() => setTimedOut(true), SESSION_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [isPending]);
  if (timedOut) return <AuthTimeout />;
  if (isPending) return <AuthLoading />;
  if (error || !session) {
    return <Navigate to="/login" state={{
      from: location.pathname
    }} replace />;
  }
  return <>{children}</>;
}

// ── RoleRoute ─────────────────────────────────────────────────────────────────
/**
 * Requires the user to have one of the allowed roles.
 * Unauthenticated → /login. Wrong role → / (shop home).
 */
export function RoleRoute({
  children,
  roles
}: {
  children: ReactNode;
  roles: JewacoRole[];
}) {
  const {
    data: session,
    isPending,
    error
  } = useSession();
  const location = useLocation();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (!isPending) return;
    const t = setTimeout(() => setTimedOut(true), SESSION_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [isPending]);
  if (timedOut) return <AuthTimeout />;
  if (isPending) return <AuthLoading />;
  if (error || !session) {
    return <Navigate to="/login" state={{
      from: location.pathname
    }} replace />;
  }
  const userRole = (session.user as {
    role?: string;
  }).role as JewacoRole | undefined;
  if (!userRole || !roles.includes(userRole)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

// ── AdminRoute ────────────────────────────────────────────────────────────────
/** Allows store_keeper + manager + super_admin */
export function AdminRoute({
  children
}: {
  children: ReactNode;
}) {
  return <RoleRoute roles={['store_keeper', 'manager', 'super_admin']}>
      {children}
    </RoleRoute>;
}

// ── Manager+ Route (manager and super_admin only) ────────────────────────────
export function ManagerRoute({
  children
}: {
  children: ReactNode;
}) {
  return <RoleRoute roles={['manager', 'super_admin']}>
      {children}
    </RoleRoute>;
}

// ── Super Admin Route (super_admin only) ──────────────────────────────────────
export function SuperAdminRoute({
  children
}: {
  children: ReactNode;
}) {
  return <RoleRoute roles={['super_admin']}>
      {children}
    </RoleRoute>;
}

// ── LogoutButton ──────────────────────────────────────────────────────────────
export function LogoutButton({
  className = '',
  children = 'Sign Out'
}: {
  className?: string;
  children?: ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(false);
  async function handleLogout() {
    setIsLoading(true);
    try {
      await signOut();
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
      setIsLoading(false);
    }
  }
  return <button onClick={handleLogout} disabled={isLoading} className={className || 'px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md disabled:opacity-50'}>
      {isLoading ? 'Signing out...' : children}
    </button>;
}
