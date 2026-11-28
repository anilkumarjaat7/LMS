import { useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { uploadMedia } from '../api/lmsApi';
import { extractApiError } from '../api/authApi';

const MAX_BYTES = 500 * 1024 * 1024; // 500 MB
const ACCEPTED_TYPES = {
  image: 'image/jpeg,image/png,image/webp',
  video: 'video/mp4,video/webm,video/quicktime',
  pdf: 'application/pdf',
  all: 'image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,application/pdf',
};

export default function MediaUploadField({
  label,
  objectKey,
  previewUrl,
  acceptKind = 'image',
  onChange,
  helperText,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_BYTES) {
      setError('File exceeds the 500 MB maximum size limit.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    try {
      const result = await uploadMedia(file, (evt) => {
        if (evt.total) {
          setProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      onChange(result.objectKey || '', result.signedUrl || '');
    } catch (err) {
      setError(extractApiError(err, 'Media upload failed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function handleClear() {
    setError('');
    onChange('', '');
  }

  const KindIcon =
    acceptKind === 'video' ? Film : acceptKind === 'pdf' ? FileText : ImageIcon;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700">{label}</label>
        {(objectKey || previewUrl) && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 transition hover:border-indigo-300">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES[acceptKind] || ACCEPTED_TYPES.all}
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-indigo-600">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <KindIcon className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">
                {uploading
                  ? `Uploading to S3... ${progress}%`
                  : objectKey
                    ? objectKey
                    : previewUrl
                      ? 'Existing media attached'
                      : 'No file selected'}
              </p>
              <p className="text-[11px] text-slate-500">
                {helperText || 'JPEG, PNG, WebP, MP4, WebM, MOV, or PDF (max 500 MB)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5 text-indigo-600" />
            <span>{objectKey || previewUrl ? 'Replace file' : 'Upload file'}</span>
          </button>
        </div>

        {uploading && (
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-indigo-600 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Live preview using temporary signedUrl */}
        {previewUrl && !uploading && (
          <div className="mt-3 border-t border-slate-200/80 pt-3">
            {acceptKind === 'image' && (
              <img
                src={previewUrl}
                alt={label}
                className="h-24 w-auto rounded-lg border border-slate-200 object-cover bg-white"
              />
            )}
            {acceptKind === 'video' && (
              <video
                src={previewUrl}
                controls
                className="max-h-36 w-full rounded-lg border border-slate-200 bg-black"
              />
            )}
            {acceptKind === 'pdf' && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Preview uploaded PDF</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Optional manual objectKey input for power users / existing keys */}
      <input
        type="text"
        value={objectKey || ''}
        onChange={(e) => onChange(e.target.value, previewUrl)}
        placeholder="Or paste S3 objectKey (e.g. lms/12/file.png)"
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-[11px] text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
      />

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
