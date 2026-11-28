import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { extractApiError } from '../api/authApi';
import RoleBadge from '../components/RoleBadge';

const ROLE_PERMISSIONS = {
  ADMIN: [
    'Read & manage all courses',
    'Read & manage all categories',
    'Read & manage all modules and lessons',
    'List, change roles, and delete users',
  ],
  TEACHER: [
    'Read all courses; create & manage owned courses',
    'Read and create categories',
    'Read all; manage content for owned courses',
    'No user-management access',
  ],
  USER: [
    'Read published courses only',
    'Read-only category access',
    'Read modules & lessons of published courses',
    'No user-management access',
  ],
};

export default function ProfilePage() {
  const { user, refreshUser, refreshSession, logout, logoutAll } = useAuth();
  const navigate = useNavigate();

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busyAction, setBusyAction] = useState('');

  const roleKey = String(user?.role || 'USER').toUpperCase();
  const permissions = ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.USER;

  async function handleSyncProfile() {
    setBusyAction('sync');
    setErrorMessage('');
    setStatusMessage('');
    try {
      await refreshUser();
      setStatusMessage('Profile synced from /api/auth/getme.');
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Failed to refresh profile.'));
    } finally {
      setBusyAction('');
    }
  }

  async function handleRefreshToken() {
    setBusyAction('refresh');
    setErrorMessage('');
    setStatusMessage('');
    try {
      const res = await refreshSession();
      setStatusMessage(res?.message || 'Access token refreshed successfully.');
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Failed to refresh access token.'));
    } finally {
      setBusyAction('');
    }
  }

  async function handleLogout() {
    setBusyAction('logout');
    setErrorMessage('');
    try {
      await logout();
      navigate('/signin', { replace: true });
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Failed to sign out.'));
      setBusyAction('');
    }
  }

  async function handleLogoutAll() {
    setBusyAction('logoutAll');
    setErrorMessage('');
    try {
      await logoutAll();
      navigate('/signin', { replace: true });
    } catch (err) {
      setErrorMessage(extractApiError(err, 'Failed to sign out of all sessions.'));
      setBusyAction('');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 font-display text-2xl font-bold text-white shadow-md shadow-indigo-600/20">
              {user?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  {user?.username || 'User'}
                </h1>
                <RoleBadge role={user?.role} size="md" />
              </div>
              <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user?.verfied ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Email Verified
              </span>
            ) : (
              <Link
                to="/verify-email"
                state={{ email: user?.email }}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition"
              >
                <AlertCircle className="h-4 w-4" />
                Verify Email Now
              </Link>
            )}
          </div>
        </div>

        {statusMessage && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Details & Role Permissions */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Account Details */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Account Details</h2>
            <button
              type="button"
              onClick={handleSyncProfile}
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busyAction === 'sync' ? 'animate-spin' : ''}`} />
              <span>Sync (/getme)</span>
            </button>
          </div>

          <dl className="mt-5 divide-y divide-slate-100">
            <div className="flex items-center justify-between py-3.5">
              <dt className="flex items-center gap-2 text-sm text-slate-500">
                <UserIcon className="h-4 w-4 text-slate-400" />
                Username
              </dt>
              <dd className="text-sm font-semibold text-slate-900">{user?.username || '—'}</dd>
            </div>

            <div className="flex items-center justify-between py-3.5">
              <dt className="flex items-center gap-2 text-sm text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                Email
              </dt>
              <dd className="text-sm font-semibold text-slate-900">{user?.email || '—'}</dd>
            </div>

            <div className="flex items-center justify-between py-3.5">
              <dt className="flex items-center gap-2 text-sm text-slate-500">
                <Phone className="h-4 w-4 text-slate-400" />
                Phone
              </dt>
              <dd className="text-sm font-semibold text-slate-900">{user?.phone || '—'}</dd>
            </div>

            <div className="flex items-center justify-between py-3.5">
              <dt className="flex items-center gap-2 text-sm text-slate-500">
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                Role
              </dt>
              <dd>
                <RoleBadge role={user?.role} />
              </dd>
            </div>

            <div className="flex items-center justify-between py-3.5">
              <dt className="flex items-center gap-2 text-sm text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-slate-400" />
                Verification Status
              </dt>
              <dd className="text-sm font-semibold text-slate-900">
                {user?.verfied ? 'Verified (true)' : 'Unverified (false)'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Role Access & Session Security */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Your {roleKey} Permissions
            </h2>
            <ul className="mt-4 space-y-2.5">
              {permissions.map((perm) => (
                <li key={perm} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>{perm}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Session &amp; Security</h2>
            <p className="text-xs text-slate-500">
              Access tokens expire every 15 minutes and rotate via your HttpOnly refresh cookie.
            </p>

            <button
              type="button"
              onClick={handleRefreshToken}
              disabled={Boolean(busyAction)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50 cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              <span>
                {busyAction === 'refresh' ? 'Refreshing token...' : 'Rotate Access Token'}
              </span>
            </button>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1">
              <button
                type="button"
                onClick={handleLogout}
                disabled={Boolean(busyAction)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{busyAction === 'logout' ? 'Signing out...' : 'Sign Out'}</span>
              </button>

              <button
                type="button"
                onClick={handleLogoutAll}
                disabled={Boolean(busyAction)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{busyAction === 'logoutAll' ? 'Clearing...' : 'Sign Out All'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
