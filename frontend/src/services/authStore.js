/**
 * Persistent In-Browser User Accounts Database & Session Store.
 *
 * Stores registered user accounts in localStorage under `variance_users_db`
 * using native Web Crypto API SHA-256 password hashing.
 * Active login session is tracked separately under `current_session` so that
 * logging out preserves all registered accounts, limits, CSV ledgers, and cash notes.
 */

export const USERS_DB_KEY = 'variance_users_db';
export const CURRENT_SESSION_KEY = 'current_session';

// Legacy session keys kept clean on logout only
export const LEGACY_USER_KEY = 'vt_auth_user';
export const LEGACY_TOKEN_KEY = 'vt_auth_token';

/**
 * Hashes a raw password string using the browser's native Web Crypto API (SHA-256).
 * Returns a lowercase 64-character hexadecimal digest.
 */
export async function hashPassword(password) {
  const raw = String(password || '');
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(raw);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Deterministic fallback for non-secure contexts without crypto.subtle
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
}

/**
 * Reads all registered user records from `variance_users_db`.
 */
export function getUsersDatabase() {
  try {
    const raw = localStorage.getItem(USERS_DB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('[AuthStore] Failed to read users database:', err);
    return [];
  }
}

/**
 * Persists the user records array into `variance_users_db`.
 */
function saveUsersDatabase(users) {
  try {
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
  } catch (err) {
    console.error('[AuthStore] Failed to write users database:', err);
    throw new Error('Unable to save account to browser storage.');
  }
}

/**
 * Generates a clean, storage-safe deterministic user ID from email.
 */
function buildUserId(normalizedEmail) {
  const safeSlug = normalizedEmail.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `usr_${safeSlug}`;
}

/**
 * Strips sensitive passwordHash before storing in session or returning to React UI.
 */
function toPublicUser(record) {
  return {
    id: record.id,
    name: record.name,
    displayName: record.name,
    full_name: record.name,
    email: record.email,
    createdAt: record.createdAt,
    created_at: record.createdAt,
  };
}

/**
 * Active Session Management (`current_session`).
 */
export const sessionStore = {
  getSession() {
    try {
      const raw = localStorage.getItem(CURRENT_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.token && parsed?.user) {
          return parsed;
        }
      }
      // Fallback check for legacy keys if session wasn't migrated yet
      const legacyToken = localStorage.getItem(LEGACY_TOKEN_KEY);
      const legacyUserRaw = localStorage.getItem(LEGACY_USER_KEY);
      if (legacyToken && legacyUserRaw) {
        const legacyUser = JSON.parse(legacyUserRaw);
        if (legacyUser) {
          return { token: legacyToken, user: legacyUser };
        }
      }
      return null;
    } catch {
      return null;
    }
  },

  setSession(user, token) {
    const sessionToken = token || `vt-session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const payload = { token: sessionToken, user };
    try {
      localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify(payload));
      localStorage.setItem(LEGACY_TOKEN_KEY, sessionToken);
      localStorage.setItem(LEGACY_USER_KEY, JSON.stringify(user));
    } catch (err) {
      console.warn('[AuthStore] Failed to persist current_session:', err);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth_state_change', { detail: user }));
    }
    return payload;
  },

  /**
   * Clears ONLY the active session keys.
   * Preserves `variance_users_db`, `variance_limit_*`, `variance_data_*`, and `variance_cash_*`.
   */
  clearSession() {
    try {
      localStorage.removeItem(CURRENT_SESSION_KEY);
      localStorage.removeItem(LEGACY_TOKEN_KEY);
      localStorage.removeItem(LEGACY_USER_KEY);
    } catch (err) {
      console.warn('[AuthStore] Failed to clear current_session:', err);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth_state_change', { detail: null }));
    }
  },
};

/**
 * Sign Up Flow:
 * 1. Checks if email already exists in `variance_users_db`.
 * 2. Hashes password using Web Crypto API SHA-256.
 * 3. Stores `{ id, name, email, passwordHash, createdAt }` in `variance_users_db`.
 * 4. Initializes `current_session`.
 */
export async function registerUser({ name, email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const trimmedName = String(name || '').trim();
  const rawPassword = String(password || '');

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!trimmedName) {
    throw new Error('Please enter your full name.');
  }
  if (rawPassword.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }

  const users = getUsersDatabase();
  const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists. Please sign in instead.');
  }

  const passwordHash = await hashPassword(rawPassword);
  const newRecord = {
    id: buildUserId(normalizedEmail),
    name: trimmedName,
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  saveUsersDatabase([...users, newRecord]);

  const publicUser = toPublicUser(newRecord);
  const session = sessionStore.setSession(publicUser);

  return {
    user: publicUser,
    access_token: session.token,
    token_type: 'bearer',
  };
}

/**
 * Sign In Flow:
 * 1. Looks up email in `variance_users_db`.
 * 2. Throws clear "Account not found" error if absent.
 * 3. Hashes entered password with SHA-256 and verifies against stored `passwordHash`.
 * 4. Throws clear "Incorrect password" error on mismatch.
 * 5. Initializes `current_session`.
 */
export async function authenticateUser({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!normalizedEmail) {
    throw new Error('Please enter your email address.');
  }
  if (!rawPassword) {
    throw new Error('Please enter your password.');
  }

  const users = getUsersDatabase();
  const storedUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!storedUser) {
    throw new Error('Account not found. Please check your email or create an account.');
  }

  const enteredHash = await hashPassword(rawPassword);
  if (enteredHash !== storedUser.passwordHash) {
    throw new Error('Incorrect password. Please verify your credentials and try again.');
  }

  const publicUser = toPublicUser(storedUser);
  const session = sessionStore.setSession(publicUser);

  return {
    user: publicUser,
    access_token: session.token,
    token_type: 'bearer',
  };
}

/**
 * Ensures the optional 1-click demo credential exists in `variance_users_db`
 * only when the user explicitly clicks "Fill Demo Credentials".
 */
export async function ensureDemoAccountExists(email, password, name = 'Demo Scholar') {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const users = getUsersDatabase();
  const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) return toPublicUser(existing);

  const passwordHash = await hashPassword(password);
  const record = {
    id: buildUserId(normalizedEmail),
    name,
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  saveUsersDatabase([...users, record]);
  return toPublicUser(record);
}
