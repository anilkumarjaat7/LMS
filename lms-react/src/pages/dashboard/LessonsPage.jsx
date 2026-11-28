import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  createLesson,
  deleteLesson,
  listCourses,
  listLessons,
  listModules,
  updateLesson,
} from '../../api/lmsApi';
import { extractApiError } from '../../api/authApi';
import Modal from '../../components/Modal';
import MediaUploadField from '../../components/MediaUploadField';

const EMPTY_LESSON_FORM = {
  name: '',
  description: '',
  sequenceNo: '1',
  durationMinutes: '0',
  isFree: false,
  videoObjectKey: '',
  videoPreviewUrl: '',
  notesObjectKey: '',
  notesPreviewUrl: '',
};

export default function LessonsPage() {
  const { user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);

  const [selectedCourseId, setSelectedCourseId] = useState(searchParams.get('courseId') || '');
  const [selectedModuleId, setSelectedModuleId] = useState(searchParams.get('moduleId') || '');

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingModules, setLoadingModules] = useState(false);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [form, setForm] = useState(EMPTY_LESSON_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Load courses on mount
  useEffect(() => {
    let active = true;
    async function loadCourses() {
      setLoadingCourses(true);
      try {
        const list = await listCourses();
        if (!active) return;
        setCourses(list);
        if (!selectedCourseId && list.length > 0) {
          setSelectedCourseId(String(list[0].id));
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

  // Load modules when course changes
  useEffect(() => {
    if (!selectedCourseId) {
      return undefined;
    }
    let active = true;
    async function loadModules() {
      setLoadingModules(true);
      setError('');
      try {
        const list = await listModules(selectedCourseId);
        if (!active) return;
        const sorted = [...list].sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0));
        setModules(sorted);

        const currentExists = sorted.some((m) => String(m.id) === String(selectedModuleId));
        if (!currentExists) {
          const nextModuleId = sorted.length > 0 ? String(sorted[0].id) : '';
          setSelectedModuleId(nextModuleId);
          setSearchParams(
            nextModuleId
              ? { courseId: selectedCourseId, moduleId: nextModuleId }
              : { courseId: selectedCourseId },
            { replace: true },
          );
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCourseId]);

  // Load lessons when module changes
  useEffect(() => {
    if (!selectedCourseId || !selectedModuleId) {
      return undefined;
    }
    let active = true;
    async function loadLessons() {
      setLoadingLessons(true);
      setError('');
      try {
        const data = await listLessons(selectedCourseId, selectedModuleId);
        if (active) {
          setLessons([...data].sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0)));
        }
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load lessons.'));
      } finally {
        if (active) setLoadingLessons(false);
      }
    }
    loadLessons();
    return () => {
      active = false;
    };
  }, [selectedCourseId, selectedModuleId]);

  function handleCourseChange(newCourseId) {
    setSelectedCourseId(newCourseId);
    setSelectedModuleId('');
    setModules([]);
    setLessons([]);
    setStatusMsg('');
    setSearchParams(newCourseId ? { courseId: newCourseId } : {});
  }

  function handleModuleChange(newModuleId) {
    setSelectedModuleId(newModuleId);
    if (!newModuleId) setLessons([]);
    setStatusMsg('');
    setSearchParams(
      newModuleId
        ? { courseId: selectedCourseId, moduleId: newModuleId }
        : { courseId: selectedCourseId },
    );
  }

  function openCreateModal() {
    setEditingLesson(null);
    setForm({
      ...EMPTY_LESSON_FORM,
      sequenceNo: String(lessons.length + 1),
    });
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(lesson) {
    setEditingLesson(lesson);
    setForm({
      name: lesson.name || '',
      description: lesson.description || '',
      sequenceNo: String(lesson.sequenceNo || 1),
      durationMinutes: String(lesson.durationMinutes ?? 0),
      isFree: Boolean(lesson.isFree),
      videoObjectKey: '',
      videoPreviewUrl: lesson.videoUrl || '',
      notesObjectKey: '',
      notesPreviewUrl: lesson.notesUrl || '',
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Lesson name is required.');
      return;
    }
    const seq = Number(form.sequenceNo);
    if (!Number.isInteger(seq) || seq < 1) {
      setFormError('Sequence number must be an integer starting at 1.');
      return;
    }
    const dur = Number(form.durationMinutes || 0);
    if (Number.isNaN(dur) || dur < 0) {
      setFormError('Duration must be zero or positive.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        videoObjectKey: form.videoObjectKey.trim() || null,
        notesObjectKey: form.notesObjectKey.trim() || null,
        sequenceNo: seq,
        durationMinutes: dur,
        isFree: Boolean(form.isFree),
      };

      if (editingLesson) {
        const updated = await updateLesson(
          selectedCourseId,
          selectedModuleId,
          editingLesson.id,
          payload,
        );
        setLessons((prev) =>
          prev
            .map((l) => (l.id === editingLesson.id ? updated : l))
            .sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0)),
        );
        setStatusMsg(`Updated lesson "${updated.name}".`);
      } else {
        const created = await createLesson(selectedCourseId, selectedModuleId, payload);
        setLessons((prev) =>
          [...prev, created].sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0)),
        );
        setStatusMsg(`Created lesson "${created.name}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractApiError(err, 'Failed to save lesson.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(lesson) {
    if (!window.confirm(`Delete lesson "${lesson.name}"?`)) return;
    setError('');
    setStatusMsg('');
    try {
      await deleteLesson(selectedCourseId, selectedModuleId, lesson.id);
      setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
      setStatusMsg(`Deleted lesson "${lesson.name}".`);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete lesson.'));
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Lessons</h1>
          <p className="text-sm text-slate-500">
            Select a course and module to view lessons, play videos, open PDF notes, or upload
            new content.
          </p>
        </div>

        {canManage && selectedCourseId && selectedModuleId && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Lesson</span>
          </button>
        )}
      </div>

      {/* Course & Module Selectors */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-2">
        <div>
          <label
            htmlFor="lesson-course-select"
            className="block text-[11px] font-bold uppercase text-slate-500 mb-1"
          >
            Course
          </label>
          {loadingCourses ? (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          ) : (
            <select
              id="lesson-course-select"
              value={selectedCourseId}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {courses.length === 0 && <option value="">No courses available</option>}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title || c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label
            htmlFor="lesson-module-select"
            className="block text-[11px] font-bold uppercase text-slate-500 mb-1"
          >
            Module
          </label>
          {loadingModules ? (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          ) : (
            <select
              id="lesson-module-select"
              value={selectedModuleId}
              onChange={(e) => handleModuleChange(e.target.value)}
              disabled={!selectedCourseId || modules.length === 0}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-50"
            >
              {modules.length === 0 && <option value="">No modules in course</option>}
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.sequenceNo} · {m.name}
                </option>
              ))}
            </select>
          )}
        </div>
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

      {loadingLessons ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : !selectedModuleId || lessons.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Video className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {selectedModuleId ? 'No lessons in this module yet' : 'Select a module to view lessons'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    Lesson #{lesson.sequenceNo}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {lesson.durationMinutes ?? 0} min
                    </span>
                    {lesson.isFree && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        FREE PREVIEW
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {lesson.name}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {lesson.description || 'No description provided.'}
                </p>

                {lesson.videoUrl && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-black">
                    <video src={lesson.videoUrl} controls className="max-h-52 w-full" />
                  </div>
                )}

                {lesson.notesUrl && (
                  <a
                    href={lesson.notesUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open Lesson Notes (PDF)</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {canManage && (
                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openEditModal(lesson)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Update</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(lesson)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
        title={editingLesson ? `Update Lesson #${editingLesson.id}` : 'Create Lesson'}
        subtitle="Upload video (MP4/WebM/MOV) and PDF notes to S3."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lesson Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="First lesson"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Introduction to the topic"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 items-center">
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                min="0"
                value={form.durationMinutes}
                onChange={(e) => setForm((p) => ({ ...p, durationMinutes: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 pt-5 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFree}
                onChange={(e) => setForm((p) => ({ ...p, isFree: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Mark as free preview</span>
            </label>
          </div>

          <MediaUploadField
            label="Lesson Video (S3)"
            acceptKind="video"
            objectKey={form.videoObjectKey}
            previewUrl={form.videoPreviewUrl}
            onChange={(objectKey, signedUrl) =>
              setForm((p) => ({
                ...p,
                videoObjectKey: objectKey,
                videoPreviewUrl: signedUrl,
              }))
            }
          />

          <MediaUploadField
            label="Lesson Notes PDF (S3)"
            acceptKind="pdf"
            objectKey={form.notesObjectKey}
            previewUrl={form.notesPreviewUrl}
            onChange={(objectKey, signedUrl) =>
              setForm((p) => ({
                ...p,
                notesObjectKey: objectKey,
                notesPreviewUrl: signedUrl,
              }))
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
              <span>{editingLesson ? 'Save Changes' : 'Create Lesson'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
