import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  createCourse,
  deleteCourse,
  listAdminUsers,
  listCategories,
  listCourses,
  updateCourse,
} from '../../api/lmsApi';
import { extractApiError } from '../../api/authApi';
import Modal from '../../components/Modal';
import MediaUploadField from '../../components/MediaUploadField';

const EMPTY_COURSE_FORM = {
  categoryId: '',
  name: '',
  title: '',
  shortDesc: '',
  longDesc: '',
  price: '0',
  curriculum: '',
  bannerImageKey: '',
  bannerPreviewUrl: '',
  cardImageKey: '',
  cardPreviewUrl: '',
  status: 'DRAFT',
  teacherId: '',
};

export default function CoursesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const canManage = isAdmin || user?.role === 'TEACHER';

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAll() {
      try {
        const [crs, cats] = await Promise.all([listCourses(), listCategories()]);
        if (!active) return;
        setCourses(crs);
        setCategories(cats);

        if (isAdmin) {
          try {
            const allUsers = await listAdminUsers();
            if (active) setTeachers(allUsers.filter((u) => u.role === 'TEACHER'));
          } catch {
            if (active) setTeachers([]);
          }
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load courses.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAll();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  function openCreateModal() {
    setEditingCourse(null);
    setForm(EMPTY_COURSE_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(course) {
    const matchedCat = categories.find((c) => c.name === course.categoryName);
    setEditingCourse(course);
    setForm({
      categoryId: matchedCat ? String(matchedCat.id) : '',
      name: course.name || '',
      title: course.title || '',
      shortDesc: course.shortDesc || '',
      longDesc: course.longDesc || '',
      price: course.price != null ? String(course.price) : '0',
      curriculum: course.curriculum || '',
      bannerImageKey: '',
      bannerPreviewUrl: course.bannerImageUrl || '',
      cardImageKey: '',
      cardPreviewUrl: course.cardImageUrl || '',
      status: course.status || 'DRAFT',
      teacherId: '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.title.trim()) {
      setFormError('Course name and title are required.');
      return;
    }
    const priceNum = Number(form.price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setFormError('Price must be zero or positive.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        name: form.name.trim(),
        title: form.title.trim(),
        shortDesc: form.shortDesc.trim() || null,
        longDesc: form.longDesc.trim() || null,
        price: priceNum,
        curriculum: form.curriculum.trim() || null,
        bannerImageKey: form.bannerImageKey.trim() || null,
        cardImageKey: form.cardImageKey.trim() || null,
        status: form.status || 'DRAFT',
      };

      if (isAdmin && form.teacherId) {
        payload.teacherId = Number(form.teacherId);
      }

      if (editingCourse) {
        const updated = await updateCourse(editingCourse.id, payload);
        setCourses((prev) => prev.map((c) => (c.id === editingCourse.id ? updated : c)));
        setStatusMsg(`Updated course "${updated.title}".`);
      } else {
        const created = await createCourse(payload);
        setCourses((prev) => [created, ...prev]);
        setStatusMsg(`Created course "${created.title}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractApiError(err, 'Failed to save course.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(course) {
    if (!window.confirm(`Delete course "${course.title || course.name}"?`)) return;
    setError('');
    setStatusMsg('');
    try {
      await deleteCourse(course.id);
      setCourses((prev) => prev.filter((c) => c.id !== course.id));
      setStatusMsg(`Deleted course "${course.title || course.name}".`);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete course.'));
    }
  }

  const filtered = courses.filter((c) => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name?.toLowerCase().includes(q) ||
      c.title?.toLowerCase().includes(q) ||
      c.categoryName?.toLowerCase().includes(q) ||
      c.teacherName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Courses</h1>
          <p className="text-sm text-slate-500">
            {canManage
              ? 'View all courses, upload banner & card media, and create or update courses.'
              : 'Browse all published courses available on the platform.'}
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Course</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses, categories, teachers..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'PUBLISHED', 'DRAFT'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Course Cards */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No courses found</p>
          <p className="mt-1 text-xs text-slate-500">
            {canManage
              ? 'Click "Create Course" to publish or draft a new course.'
              : 'Published courses will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const cover = course.cardImageUrl || course.bannerImageUrl;
            return (
              <div
                key={course.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-indigo-200 hover:shadow-md"
              >
                <div>
                  <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
                    {cover ? (
                      <img
                        src={cover}
                        alt={course.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-sky-50 text-indigo-300">
                        <GraduationCap className="h-12 w-12" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 backdrop-blur-xs">
                        {course.categoryName || 'General'}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          course.status === 'PUBLISHED'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {course.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>By {course.teacherName || 'Instructor'}</span>
                      <span className="font-bold text-slate-900">
                        {Number(course.price || 0) === 0
                          ? 'Free'
                          : `₹${Number(course.price).toFixed(2)}`}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-lg font-bold text-slate-900 line-clamp-1">
                      {course.title || course.name}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      {course.shortDesc || course.longDesc || 'No description provided.'}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 px-5 py-3.5 flex flex-wrap items-center gap-2">
                  <Link
                    to={`/dashboard/modules?courseId=${course.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Modules</span>
                  </Link>

                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(course)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5 text-indigo-600" />
                        <span>Update</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(course)}
                        className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 cursor-pointer"
                        aria-label={`Delete ${course.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Update Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
        title={editingCourse ? `Update Course #${editingCourse.id}` : 'Create Course'}
        subtitle="Configure course details, pricing, status, and S3 media assets."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Course Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Java Basics"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Display Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Java for Beginners"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="">None</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </div>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assign Teacher (Admin only, optional)
              </label>
              <select
                value={form.teacherId}
                onChange={(e) => setForm((p) => ({ ...p, teacherId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Default (current user / keep existing)</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.username} ({t.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Short Description
            </label>
            <input
              type="text"
              value={form.shortDesc}
              onChange={(e) => setForm((p) => ({ ...p, shortDesc: e.target.value }))}
              placeholder="Start learning Java"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Long Description
            </label>
            <textarea
              rows={3}
              value={form.longDesc}
              onChange={(e) => setForm((p) => ({ ...p, longDesc: e.target.value }))}
              placeholder="Detailed course description..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Curriculum</label>
            <input
              type="text"
              value={form.curriculum}
              onChange={(e) => setForm((p) => ({ ...p, curriculum: e.target.value }))}
              placeholder="Variables, classes, and APIs"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <MediaUploadField
              label="Banner Image (S3)"
              acceptKind="image"
              objectKey={form.bannerImageKey}
              previewUrl={form.bannerPreviewUrl}
              onChange={(objectKey, signedUrl) =>
                setForm((p) => ({
                  ...p,
                  bannerImageKey: objectKey,
                  bannerPreviewUrl: signedUrl,
                }))
              }
            />

            <MediaUploadField
              label="Card Image (S3)"
              acceptKind="image"
              objectKey={form.cardImageKey}
              previewUrl={form.cardPreviewUrl}
              onChange={(objectKey, signedUrl) =>
                setForm((p) => ({
                  ...p,
                  cardImageKey: objectKey,
                  cardPreviewUrl: signedUrl,
                }))
              }
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingCourse ? 'Save Changes' : 'Create Course'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
