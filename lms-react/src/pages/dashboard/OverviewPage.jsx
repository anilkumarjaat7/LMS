import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FolderTree,
  GraduationCap,
  Layers,
  Loader2,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { listAdminUsers, listCategories, listCourses } from '../../api/lmsApi';
import { extractApiError } from '../../api/authApi';
import RoleBadge from '../../components/RoleBadge';

export default function OverviewPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [usersCount, setUsersCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      setLoading(true);
      setError('');
      try {
        const [cats, crs] = await Promise.all([listCategories(), listCourses()]);
        if (!active) return;
        setCategories(cats);
        setCourses(crs);

        if (isAdmin) {
          try {
            const adminUsers = await listAdminUsers();
            if (active) setUsersCount(adminUsers.length);
          } catch {
            if (active) setUsersCount(null);
          }
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load dashboard overview.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const publishedCount = courses.filter((c) => c.status === 'PUBLISHED').length;
  const draftCount = courses.filter((c) => c.status === 'DRAFT').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Welcome back, {user?.username}
            </h1>
            <RoleBadge role={user?.role} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Manage your LMS categories, courses, modules, lessons, and account settings from one
            place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/dashboard/courses"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <GraduationCap className="h-4 w-4" />
            <span>Explore Courses</span>
          </Link>
          <Link
            to="/dashboard/categories"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FolderTree className="h-4 w-4" />
            <span>Categories</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Courses
                </span>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-slate-900">
                {courses.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {publishedCount} published · {draftCount} draft
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Categories
                </span>
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <FolderTree className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-slate-900">
                {categories.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Course taxonomy groups</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Account Status
                </span>
                <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-slate-900">
                {user?.verfied ? 'Verified' : 'Unverified'}
              </p>
              <p className="mt-1 text-xs text-slate-500">Role: {user?.role}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {isAdmin ? 'Platform Users' : 'Content Builder'}
                </span>
                <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                  {isAdmin ? <Users className="h-4 w-4" /> : <Layers className="h-4 w-4" />}
                </div>
              </div>
              {isAdmin ? (
                <>
                  <p className="mt-3 font-display text-3xl font-bold text-slate-900">
                    {usersCount ?? '—'}
                  </p>
                  <Link
                    to="/dashboard/users"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Manage users <ArrowRight className="h-3 w-3" />
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-3 font-display text-xl font-bold text-slate-900">
                    Modules &amp; Lessons
                  </p>
                  <Link
                    to="/dashboard/lessons"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Browse lessons <ArrowRight className="h-3 w-3" />
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Quick Navigation Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Link
              to="/dashboard/categories"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <FolderTree className="h-5 w-5 text-indigo-600" />
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-slate-900">
                Manage Categories
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                View all categories, upload category icons to S3, and create or update groups.
              </p>
            </Link>

            <Link
              to="/dashboard/modules"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <Layers className="h-5 w-5 text-emerald-600" />
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-slate-900">
                Manage Modules
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Select any course to view, sequence, create, or update its curriculum modules.
              </p>
            </Link>

            <Link
              to="/dashboard/lessons"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <Video className="h-5 w-5 text-amber-600" />
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-amber-600" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-slate-900">
                Manage Lessons
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Upload lesson videos and PDF notes to S3, configure duration, and mark free
                previews.
              </p>
            </Link>
          </div>

          {/* Recent Courses */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Recent Courses</h2>
              <Link
                to="/dashboard/courses"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all courses →
              </Link>
            </div>

            {courses.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No courses found yet. Head to the Courses tab to create your first course.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {courses.slice(0, 6).map((course) => (
                  <div
                    key={course.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-indigo-600">
                        {course.categoryName || 'Uncategorized'}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          course.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {course.status}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                      {course.title || course.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">
                      Instructor: {course.teacherName || '—'} · Price: ₹{Number(course.price || 0).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
