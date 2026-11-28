import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  createModule,
  deleteModule,
  listCourses,
  listModules,
  updateModule,
} from '../../api/lmsApi';
import { extractApiError } from '../../api/authApi';
import Modal from '../../components/Modal';
import MediaUploadField from '../../components/MediaUploadField';

const EMPTY_MODULE_FORM = {
  name: '',
  sequenceNo: '1',
  moduleIconKey: '',
  previewUrl: '',
};

export default function ModulesPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(searchParams.get('courseId') || '');
  const [modules, setModules] = useState([]);

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingModules, setLoadingModules] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [form, setForm] = useState(EMPTY_MODULE_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadCourses() {
      setLoadingCourses(true);
      try {
        const list = await listCourses();
        if (!active) return;
        setCourses(list);
        if (!selectedCourseId && list.length > 0) {
          const firstId = String(list[0].id);
          setSelectedCourseId(firstId);
          setSearchParams({ courseId: firstId }, { replace: true });
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load courses.'));
      } finally {
        if (active) setLoadingCourses(false);
      }
    }
    loadCourses();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedCourseId) {
      return undefined;
    }
    let active = true;
    async function loadModules() {
      setError('');
      setLoadingModules(true);
      try {
        const data = await listModules(selectedCourseId);
        if (active) {
          setModules([...data].sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0)));
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load modules.'));
      } finally {
        if (active) setLoadingModules(false);
      }
    }
    loadModules();
    return () => {
      active = false;
    };
  }, [selectedCourseId]);

  function handleCourseChange(newId) {
    setSelectedCourseId(newId);
    if (!newId) setModules([]);
    setStatusMsg('');
    if (newId) {
      setSearchParams({ courseId: newId });
    } else {
      setSearchParams({});
    }
  }

  function openCreateModal() {
    setEditingModule(null);
    setForm({
      ...EMPTY_MODULE_FORM,
      sequenceNo: String(modules.length + 1),
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(mod) {
    setEditingModule(mod);
    setForm({
      name: mod.name || '',
      sequenceNo: String(mod.sequenceNo || 1),
      moduleIconKey: '',
      previewUrl: mod.iconUrl || '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Module name is required.');
      return;
    }
    const seq = Number(form.sequenceNo);
    if (!Number.isInteger(seq) || seq < 1) {
      setFormError('Sequence number must be an integer starting at 1.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        sequenceNo: seq,
        moduleIconKey: form.moduleIconKey.trim() || null,
      };

      if (editingModule) {
        const updated = await updateModule(selectedCourseId, editingModule.id, payload);
        setModules((prev) =>
          prev
            .map((m) => (m.id === editingModule.id ? updated : m))
            .sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0)),
        );
        setStatusMsg(`Updated module "${updated.name}".`);
      } else {
        const created = await createModule(selectedCourseId, payload);
        setModules((prev) =>
          [...prev, created].sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0)),
        );
        setStatusMsg(`Created module "${created.name}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractApiError(err, 'Failed to save module.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(mod) {
    if (
      !window.confirm(
        `Delete module "${mod.name}"? This will also delete all lessons inside this module.`,
      )
    ) {
      return;
    }
    setError('');
    setStatusMsg('');
    try {
      await deleteModule(selectedCourseId, mod.id);
      setModules((prev) => prev.filter((m) => m.id !== mod.id));
      setStatusMsg(`Deleted module "${mod.name}".`);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete module.'));
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Course Modules</h1>
          <p className="text-sm text-slate-500">
            Select a course to view, sequence, create, or update its modules.
          </p>
        </div>

        {canManage && selectedCourseId && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Module</span>
          </button>
        )}
      </div>

      {/* Course Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3 flex-1">
          <label htmlFor="module-course-select" className="text-xs font-bold uppercase text-slate-500">
            Course:
          </label>
          {loadingCourses ? (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          ) : (
            <select
              id="module-course-select"
              value={selectedCourseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="max-w-md w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {courses.length === 0 && <option value="">No courses available</option>}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title || c.name} ({c.status})
                </option>
              ))}
            </select>
          )}
        </div>
        <span className="text-xs font-medium text-slate-500">
          {modules.length} {modules.length === 1 ? 'module' : 'modules'}
        </span>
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

      {loadingModules ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : !selectedCourseId || modules.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Layers className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {selectedCourseId ? 'No modules in this course yet' : 'Select a course first'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-emerald-50 text-emerald-600">
                    {mod.iconUrl ? (
                      <img src={mod.iconUrl} alt={mod.name} className="h-full w-full object-cover" />
                    ) : (
                      <Layers className="h-5 w-5" />
                    )}
                  </div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    Seq #{mod.sequenceNo}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-slate-900">{mod.name}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Module ID #{mod.id} · Course #{mod.courseId}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <Link
                  to={`/dashboard/lessons?courseId=${selectedCourseId}&moduleId=${mod.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Lessons</span>
                </Link>

                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditModal(mod)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Update</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(mod)}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      aria-label={`Delete ${mod.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingModule ? `Update Module #${editingModule.id}` : 'Create Module'}
        subtitle="Modules organize lessons in sequential order starting at 1."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Module Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Getting Started"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sequence <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.sequenceNo}
                onChange={(e) => setForm((p) => ({ ...p, sequenceNo: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <MediaUploadField
            label="Module Icon (S3)"
            acceptKind="image"
            objectKey={form.moduleIconKey}
            previewUrl={form.previewUrl}
            onChange={(objectKey, signedUrl) =>
              setForm((p) => ({ ...p, moduleIconKey: objectKey, previewUrl: signedUrl }))
            }
          />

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
              <span>{editingModule ? 'Save Changes' : 'Create Module'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
