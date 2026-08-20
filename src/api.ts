export interface StoredState<T> {
  version: number;
  data: T;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: 'HSE_OFFICER' | 'HSE_MANAGER' | 'FINANCE' | 'SECURITY' | 'HR' | 'ADMINISTRATOR';
  isActive: boolean;
  permissions: UserPermissions;
  createdAt?: string;
}

export interface UserPermissions {
  canEdit: boolean; manageViolations: boolean; manageWarnings: boolean; manageFines: boolean;
  managePayments: boolean; manageEvidence: boolean; viewReports: boolean; manageSettings: boolean; manageUsers: boolean;
}

export const getAuthToken = () => localStorage.getItem('port_auth_token');
const authHeaders = () => ({ Authorization: `Bearer ${getAuthToken() || ''}` });

async function parseResponse(response: Response) {
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json().catch(() => ({})) : {};
  if (!response.ok) {
    if (body.error) throw new Error(body.error);
    if (response.status === 404) throw new Error('Signup service is not active. Restart the PortSafe server and try again.');
    if (response.status >= 500) throw new Error('The server could not complete the request. Please try again.');
    throw new Error(`Request failed (${response.status}).`);
  }
  return body;
}

export async function signupAccount(data: { username: string; email: string; displayName: string; password: string }) {
  return parseResponse(await fetch('/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })) as Promise<{ pending: boolean; message?: string; token?: string; user: AuthUser }>;
}

export async function loginAccount(identifier: string, password: string) {
  return parseResponse(await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier, password }) })) as Promise<{ token: string; user: AuthUser }>;
}

export async function getCurrentAccount() {
  return parseResponse(await fetch('/api/auth/me', { headers: authHeaders() })) as Promise<{ user: AuthUser }>;
}

export async function listUsers() {
  return parseResponse(await fetch('/api/users', { headers: authHeaders() })) as Promise<{ users: AuthUser[] }>;
}

export async function getPendingUserCount() {
  return parseResponse(await fetch('/api/users/pending-count', { headers: authHeaders() })) as Promise<{ count: number }>;
}

export async function updateUserAccess(id: string, data: { role: 'HSE_OFFICER' | 'HSE_MANAGER' | 'ADMINISTRATOR'; isActive: boolean; permissions: UserPermissions }) {
  return parseResponse(await fetch(`/api/users/${encodeURIComponent(id)}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(data),
  })) as Promise<{ user: AuthUser }>;
}

export async function logoutAccount() {
  await fetch('/api/auth/logout', { method: 'POST', headers: authHeaders() });
  localStorage.removeItem('port_auth_token');
}

export async function requestPasswordReset(identifier: string) {
  return parseResponse(await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier }) })) as Promise<{ message: string; developmentCode?: string; username?: string }>;
}

export async function resetPassword(identifier: string, code: string, password: string) {
  return parseResponse(await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier, code, password }) })) as Promise<{ username: string }>;
}

export async function loadState<T>(): Promise<StoredState<T> | null> {
  const response = await fetch('/api/state', { headers: authHeaders() });
  if (!response.ok) throw new Error('Could not load data from MongoDB.');
  return response.json();
}

export async function saveState<T>(data: T): Promise<void> {
  const response = await fetch('/api/state', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ data }),
  });
  if (!response.ok) throw new Error('Could not save data to MongoDB.');
}
