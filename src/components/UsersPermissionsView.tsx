import React, { useCallback, useEffect, useState } from 'react';
import { BellRing, Check, LoaderCircle, RefreshCw, Search, ShieldCheck, UserCog, UserX, Users } from 'lucide-react';
import { AuthUser, listUsers, updateUserAccess, UserPermissions } from '../api';

const permissionOptions: Array<{ key: keyof UserPermissions; label: string }> = [
  { key: 'canEdit', label: 'Edit system data' }, { key: 'manageViolations', label: 'Manage violations' },
  { key: 'manageWarnings', label: 'Manage warnings' }, { key: 'manageFines', label: 'Manage fines' },
  { key: 'managePayments', label: 'Manage payments' }, { key: 'manageEvidence', label: 'Manage evidence' },
  { key: 'viewReports', label: 'View reports' }, { key: 'manageSettings', label: 'Manage settings' },
  { key: 'manageUsers', label: 'Manage users' },
];

const roleLabels = { HSE_OFFICER: 'HSE Officer', HSE_MANAGER: 'HSE Manager', ADMINISTRATOR: 'Port Administrator' } as const;

export default function UsersPermissionsView({ currentUserId, onPendingCountChange }: { currentUserId: string; onPendingCountChange?: (count: number) => void }) {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [message, setMessage] = useState('');

  const loadUsers = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const result = await listUsers();
      setUsers(result.users);
      onPendingCountChange?.(result.users.filter(user => !user.isActive).length);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not load registered users.');
    } finally { setLoading(false); }
  }, [onPendingCountChange]);

  useEffect(() => {
    loadUsers(true);
    const refreshTimer = window.setInterval(() => loadUsers(false), 10000);
    const refreshWhenVisible = () => { if (document.visibilityState === 'visible') loadUsers(false); };
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => { window.clearInterval(refreshTimer); document.removeEventListener('visibilitychange', refreshWhenVisible); };
  }, [loadUsers]);

  const changeUser = (id: string, update: Partial<AuthUser>) => setUsers(current => current.map(user => user.id === id ? { ...user, ...update } : user));
  const togglePermission = (id: string, key: keyof UserPermissions) => setUsers(current => current.map(user => user.id === id
    ? { ...user, permissions: { ...user.permissions, [key]: !user.permissions[key] } } : user));

  const save = async (user: AuthUser, access?: boolean) => {
    setSavingId(user.id); setMessage('');
    try {
      const nextIsActive = access ?? user.isActive;
      const result = await updateUserAccess(user.id, { role: user.role as keyof typeof roleLabels, isActive: nextIsActive, permissions: user.permissions });
      changeUser(user.id, result.user);
      const nextUsers = users.map(item => item.id === user.id ? result.user : item);
      onPendingCountChange?.(nextUsers.filter(item => !item.isActive).length);
      setMessage(access === true
        ? `${result.user.displayName} was accepted and can now log in.`
        : access === false
          ? `${result.user.displayName}'s access was revoked. Administrator approval is required before the next login.`
          : `${result.user.displayName}'s permissions were saved.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save permissions.'); }
    finally { setSavingId(''); }
  };

  const filtered = users.filter(user => `${user.displayName} ${user.username} ${user.email}`.toLowerCase().includes(query.toLowerCase()));
  const pendingCount = users.filter(user => !user.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="flex items-center gap-2 text-xl font-bold text-port-blue-900"><Users className="h-6 w-6 text-port-orange-500" />Users &amp; Permissions</h2>
          <p className="mt-1 text-xs text-gray-500">Manage every registered account, assigned role, account access, and editing permissions.</p></div>
        <div className="flex w-full gap-2 sm:w-auto"><div className="relative flex-1 sm:w-80"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search users..." className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-port-blue-500/30" /></div>
          <button type="button" onClick={() => loadUsers(true)} title="Refresh users" className="rounded-xl border border-gray-200 bg-white px-3 text-port-blue-700 hover:bg-port-blue-50"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /></button></div>
      </div>

      {message && <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-800">{message}</div>}
      {pendingCount > 0 && <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white"><BellRing className="h-5 w-5" /><span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">{pendingCount}</span></span>
        <div><p className="text-sm font-black">New user approval required</p><p className="text-xs">{pendingCount} new {pendingCount === 1 ? 'user is' : 'users are'} waiting. Review the account below and press “Accept User”.</p></div>
      </div>}
      {loading ? <div className="flex justify-center py-16"><LoaderCircle className="h-7 w-7 animate-spin text-port-orange-500" /></div> : (
        <div className="grid gap-5 xl:grid-cols-2">
          {filtered.map(user => {
            const isAdmin = user.role === 'ADMINISTRATOR';
            return <section key={user.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-4">
                <div className="flex min-w-0 items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-port-blue-50 font-black uppercase text-port-blue-700">{user.displayName.charAt(0)}</div>
                  <div className="min-w-0"><h3 className="truncate text-sm font-bold text-gray-900">{user.displayName} {user.id === currentUserId && <span className="text-[9px] text-port-orange-600">(You)</span>}</h3>
                    <p className="truncate text-[11px] text-gray-500">@{user.username}{user.email ? ` · ${user.email}` : ''}</p></div></div>
                <span className={`flex shrink-0 items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-bold ${user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{user.isActive ? 'Active' : 'Pending Approval'}</span>
              </div>

              <div className="mt-4"><label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Assigned role</label>
                <select value={user.role} onChange={e => changeUser(user.id, { role: e.target.value as AuthUser['role'] })} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs font-bold text-gray-800">
                  {Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></div>

              <div className="mt-4"><div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500"><ShieldCheck className="h-4 w-4" />Permissions</div>
                {isAdmin && <p className="mb-2 rounded-lg bg-amber-50 p-2 text-[10px] text-amber-800">Port Administrators automatically have every permission.</p>}
                <div className="grid grid-cols-2 gap-2">{permissionOptions.map(option => <label key={option.key} className={`flex items-center gap-2 rounded-lg border p-2 text-[10px] font-semibold ${isAdmin ? 'bg-gray-50 text-gray-400' : 'cursor-pointer text-gray-700 hover:bg-blue-50'}`}>
                  <input type="checkbox" disabled={isAdmin} checked={isAdmin || user.permissions[option.key]} onChange={() => togglePermission(user.id, option.key)} className="h-3.5 w-3.5 accent-port-blue-600" />{option.label}</label>)}</div>
              </div>

              {user.isActive ? <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button onClick={() => save(user)} disabled={savingId === user.id} className="flex items-center justify-center gap-2 rounded-xl bg-port-blue-800 py-2.5 text-xs font-bold text-white transition hover:bg-port-orange-600 disabled:opacity-60">
                  {savingId === user.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Save Permissions</button>
                <button onClick={() => save(user, false)} disabled={savingId === user.id || user.id === currentUserId} title={user.id === currentUserId ? 'You cannot revoke your own administrator access.' : 'Require administrator approval before this user can log in again.'} className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50">
                  <UserX className="h-4 w-4" /> Revoke Access</button>
              </div> : <button onClick={() => save(user, true)} disabled={savingId === user.id} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60">
                {savingId === user.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Accept User</button>}
            </section>;
          })}
          {!filtered.length && <div className="col-span-full py-16 text-center text-sm text-gray-400"><UserCog className="mx-auto mb-2 h-8 w-8" />No users found.</div>}
        </div>
      )}
    </div>
  );
}
