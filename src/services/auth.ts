import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db, type User } from './db';

/**
 * Sign-in contract. To use university single sign-on, implement this with the SSO client (for example Supabase
 * Auth with Google Workspace or Microsoft 365) and assign it to `auth` below. No page needs to change.
 */
export interface AuthProvider {
  readonly isDemo: boolean;
  signIn(username: string): Promise<User>;
  signOut(): Promise<void>;
}
export class AuthError extends Error {}

export const useSession = create<{ user: User | null }>()(
  persist(() => ({ user: null as User | null }), { name: 'wum-library-session' }),
);

/** DEMO ONLY: accepts the sample usernames, never asks for or stores a password, and protects nothing. */
const demoProvider: AuthProvider = {
  isDemo: true,
  async signIn(username) {
    const user = db.get().users.find((u) => u.username === username.trim().toLowerCase());
    if (!user || !user.active) throw new AuthError('unknown-user');
    useSession.setState({ user });
    return user;
  },
  async signOut() {
    useSession.setState({ user: null });
  },
};
export const auth: AuthProvider = demoProvider;
export const demoAccounts = [
  { username: 'demo.student', role: 'student' },
  { username: 'demo.faculty', role: 'faculty' },
  { username: 'demo.librarian', role: 'librarian' },
] as const;
