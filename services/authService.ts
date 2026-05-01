import { AuthSession, UserCredential } from '../types';
import { DB } from './db';

export const AuthService = {
  login(username: string, password: string): AuthSession | null {
    const credentials = DB.getCredentials();
    const cred = credentials.find(
      c => c.username.toLowerCase() === username.toLowerCase()
    );
    if (!cred) return null;

    const inputHash = btoa(password);
    if (inputHash !== cred.passwordHash) return null;

    const session: AuthSession = {
      militaryId: cred.militaryId,
      username: cred.username,
      role: cred.role,
      loginAt: new Date().toISOString(),
    };
    DB.setSession(JSON.stringify(session));
    return session;
  },

  logout(): void {
    DB.clearSession();
  },

  getSession(): AuthSession | null {
    const raw = DB.getSession();
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return DB.getSession() !== null;
  },

  changePassword(militaryId: string, currentPassword: string, newPassword: string): boolean {
    const credentials = DB.getCredentials();
    const cred = credentials.find(c => c.militaryId === militaryId);
    if (!cred) return false;
    if (btoa(currentPassword) !== cred.passwordHash) return false;

    const updated: UserCredential = { ...cred, passwordHash: btoa(newPassword) };
    DB.upsertCredential(updated);
    return true;
  },
};
