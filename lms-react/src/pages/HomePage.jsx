import { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderTree,
  GraduationCap,
  KeyRound,
  Layers,
  Lock,
  MailCheck,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Video,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import RoleBadge from '../components/RoleBadge';

const CORE_FEATURES = [
  {
    icon: FolderTree,
    title: 'Categories & Course Catalog',
    description:
      'Organize courses by category with clean catalog browsing. Published courses are immediately available to learners while drafts stay private to owners and admins.',
    accent: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    icon: Layers,
    title: 'Modules & Structured Lessons',
    description:
      'Break every course into ordered modules and lessons. Mark introductory lessons with isFree previews so learners can inspect curriculum structure.',
    accent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Access Control',
    description:
      'Strict enforcement across ADMIN, TEACHER, and USER roles. Teachers manage only courses they own; admins oversee all courses, categories, and users.',
    accent: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    icon: KeyRound,
    title: 'JWT + HttpOnly Refresh Rotation',
    description:
      'Short-lived 15-minute Bearer access tokens paired with HttpOnly, SameSite=Strict refresh cookies for seamless session rotation and multi-device logout.',
    accent: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    icon: MailCheck,
    title: 'Email OTP Verification',
    description:
      'New registrations automatically trigger an email OTP verification flow so every learner and instructor account is verified before full engagement.',
    accent: 'bg-sky-50 text-sky-600 border-sky-100',
  },
  {
    icon: Users,
    title: 'Multi-Session Security',
    description:
      'Sign out of the current device or invalidate every active session across all browsers with a single click from your profile security center.',
    accent: 'bg-violet-50 text-violet-600 border-violet-100',
  },
];

const ROLE_MATRIX = [
  {
    role: 'ADMIN',
    summary: 'Full platform governance across courses, categories, content, and user management.',
    courses: 'Read & manage all courses',
    categories: 'Read & manage all categories',
    content: 'Read & manage all modules and lessons',
    users: 'List users, change roles, delete users',
  },
  {
    role: 'TEACHER',
    summary: 'Course creators who build categories, courses, modules, and lessons they own.',
    courses: 'Read all; create & manage owned courses',
    categories: 'Read & create categories',
    content: 'Read all; manage content for owned courses',
    users: 'No user-management access',
  },
  {
    role: 'USER',
    summary: 'Default role assigned on public registration for browsing and learning.',
    courses: 'Read published courses only',
    categories: 'Read-only access',
    content: 'Read modules & lessons of published courses',
    users: 'No user-management access',
  },
];

const SAMPLE_CURRICULUM = [
  {
    category: 'Backend Engineering',
    title: 'Spring Boot 3 & JWT Security Architecture',
    status: 'Published',
    modules: 6,
    lessons: 24,
    freePreview: '2 Free Lessons',
  },
  {
    category: 'Frontend Development',
    title: 'Modern React 19 & Tailwind CSS Design Systems',
    status: 'Published',
    modules: 5,
    lessons: 18,
    freePreview: '3 Free Lessons',
  },
  {
    category: 'Database & DevOps',
    title: 'Relational Modeling & Production Deployments',
    status: 'Published',
    modules: 4,
    lessons: 14,
    freePreview: '1 Free Lesson',
  },
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [selectedRole, setSelectedRole] = useState('ADMIN');

  const activeRoleInfo =
    ROLE_MATRIX.find((item) => item.role === selectedRole) || ROLE_MATRIX[0];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative border-b border-slate-200/80 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/70 via-white to-sky-50/50"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Spring Boot LMS Backend + React Frontend</span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
                A modern learning platform built for{' '}
                <span className="text-indigo-600">creators &amp; learners.</span>
              </h1>

              <p className="max-w-2xl text-base text-slate-600 sm:text-lg leading-relaxed">
                Manage categories, courses, modules, and lessons with fine-grained role-based
                access control, OTP email verification, and automatic 15-minute JWT refresh
                rotation.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                {isAuthenticated && user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700"
                    >
                      <span>Open Dashboard</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/profile"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <span>My Profile</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700"
                    >
                      <span>Get Started Free</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/signin"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <span>Sign In</span>
                    </Link>
                    <Link
                      to="/verify-email"
                      className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      <MailCheck className="h-4 w-4" />
                      <span>Verify Email OTP</span>
                    </Link>
                  </>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6 sm:max-w-lg">
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">3 Roles</p>
                  <p className="text-xs text-slate-500">Admin, Teacher, User</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">15 min</p>
                  <p className="text-xs text-slate-500">JWT Access + Cookie</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">OTP</p>
                  <p className="text-xs text-slate-500">Email Verification</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Architecture Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">LMS System Blueprint</p>
                      <p className="text-xs text-slate-500">Live API &amp; Security Flow</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    API Ready
                  </span>
                </div>

                <div className="mt-5 space-y-3.5">
                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="mt-0.5 rounded-lg bg-indigo-100 p-2 text-indigo-600">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-900">
                          1. Register &amp; Email OTP
                        </p>
                        <code className="text-[11px] font-mono text-indigo-600">
                          /api/auth/register
                        </code>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Creates a USER account and dispatches an OTP to verify your email.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="mt-0.5 rounded-lg bg-emerald-100 p-2 text-emerald-600">
                      <RefreshCw className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-900">
                          2. Token + Cookie Rotation
                        </p>
                        <code className="text-[11px] font-mono text-emerald-700">
                          /refresh-token
                        </code>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Bearer JWT in memory paired with HttpOnly SameSite=Strict refresh cookie.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="mt-0.5 rounded-lg bg-amber-100 p-2 text-amber-600">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-900">
                          3. Courses → Modules → Lessons
                        </p>
                        <code className="text-[11px] font-mono text-amber-700">RBAC</code>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Published courses open to learners; teachers manage owned curriculum.
                      </p>
                    </div>
                  </div>
                </div>

                {isAuthenticated && user && (
                  <div className="mt-5 flex items-center justify-between rounded-xl bg-indigo-50/70 px-4 py-3 border border-indigo-100">
                    <div className="flex items-center gap-2 text-xs font-medium text-indigo-900">
                      <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                      <span>Signed in as {user.username}</span>
                    </div>
                    <RoleBadge role={user.role} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Functionality Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Platform Functionality
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Everything your LMS backend powers
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Designed around your Spring Boot API conventions: opaque IDs, role-scoped permissions,
            structured course hierarchies, and secure cookie-backed authentication.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Roles & Access Section */}
      <section id="roles" className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Access Control Matrix
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
                Clear permissions for every role
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Inspect how <code className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded">ADMIN</code>,{' '}
                <code className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded">TEACHER</code>, and{' '}
                <code className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded">USER</code>{' '}
                interact with courses, categories, lessons, and user accounts.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              {ROLE_MATRIX.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setSelectedRole(item.role)}
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    selectedRole === item.role
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.role}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <div className="flex items-center gap-3">
                <RoleBadge role={activeRoleInfo.role} size="md" />
                <p className="text-sm font-medium text-slate-700">{activeRoleInfo.summary}</p>
              </div>
              {activeRoleInfo.role === 'USER' && (
                <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Default role on public signup
                </span>
              )}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Courses
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {activeRoleInfo.courses}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Categories
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {activeRoleInfo.categories}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Modules &amp; Lessons
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {activeRoleInfo.content}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Users
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {activeRoleInfo.users}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Structure Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Curriculum Preview
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              How published courses are organized
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Sample catalog layout · Ready for /api/courses integration
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SAMPLE_CURRICULUM.map((course) => (
            <div
              key={course.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {course.category}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {course.status}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {course.title}
                </h3>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-slate-400" />
                  {course.modules} Modules · {course.lessons} Lessons
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                  <Video className="h-3.5 w-3.5" />
                  {course.freePreview}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-14">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Ready to test your LMS authentication flow?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300">
                Create an account, verify your email with the 6-digit OTP, sign in with JWT +
                HttpOnly cookies, and inspect your live user profile.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                >
                  <User className="h-4 w-4" />
                  <span>Go to Profile</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                  >
                    <span>Sign Up Now</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/signin"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                  >
                    <Shield className="h-4 w-4" />
                    <span>Sign In</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
