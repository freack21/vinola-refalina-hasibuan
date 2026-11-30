import { useEffect, useId, useRef, useState } from 'react';
import {
  Bold, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, FileText, ImagePlus, Italic, Link2, Loader2, Plus,
  Trash2, Upload, X,
} from 'lucide-react';
import { ICONS, iconFor } from '../../lib/icons';
import { sanitizeHtml } from '../../lib/html';
import { uploadFile } from '../../lib/adminApi';
import { moveItem } from '../../lib/list';

/* ---------- Basic fields ---------- */

export const Field = ({ label, help, htmlFor, children, className = '' }) => (
  <div className={className}>
    {label && (
      <label htmlFor={htmlFor} className="field-label">
        {label}
      </label>
    )}
    {children}
    {help && <p className="field-help">{help}</p>}
  </div>
);

export const TextInput = ({ label, help, value, onChange, className, ...props }) => {
  const id = useId();
  return (
    <Field label={label} help={help} htmlFor={id} className={className}>
      <input id={id} className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />
    </Field>
  );
};

export const TextArea = ({ label, help, value, onChange, rows = 4, maxLength, className, ...props }) => {
  const id = useId();
  const length = (value ?? '').length;
  return (
    <Field label={label} htmlFor={id} className={className}>
      <textarea
        id={id}
        rows={rows}
        maxLength={maxLength}
        className="input resize-y leading-relaxed"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      <div className="mt-1.5 flex justify-between gap-4">
        {help ? <p className="field-help mt-0">{help}</p> : <span />}
        {maxLength && (
          <span className={`text-xs tabular-nums ${length > maxLength * 0.9 ? 'text-amber-600' : 'text-slate-400'}`}>
            {length}/{maxLength}
          </span>
        )}
      </div>
    </Field>
  );
};

/* ---------- Upload helpers ---------- */

const useUpload = (onUploaded, notify) => {
  const [busy, setBusy] = useState(false);
  const upload = async (files) => {
    const list = [...files];
    if (!list.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const file of list) urls.push(await uploadFile(file));
      onUploaded(urls);
    } catch (err) {
      notify?.('error', err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, upload };
};

const DropZone = ({ onFiles, accept, multiple, busy, children, className = '' }) => {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(e.dataTransfer.files);
      }}
      className={`${className} ${over ? 'border-brand-500 bg-brand-50' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = '';
        }}
      />
      {children({ open: () => inputRef.current?.click(), busy })}
    </div>
  );
};

/* ---------- Image (single) ---------- */

export const ImageInput = ({ label, help, value, onChange, notify, aspect = 'aspect-[4/3]', fit = 'object-cover' }) => {
  const [showUrl, setShowUrl] = useState(false);
  const { busy, upload } = useUpload(([url]) => onChange(url), notify);

  return (
    <Field label={label} help={help}>
      <DropZone onFiles={upload} accept="image/*" busy={busy} className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 transition">
        {({ open }) => (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={open}
              className={`relative grid w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-white sm:w-44 ${aspect}`}
            >
              {value ? (
                <img src={value} alt="" className={`size-full ${fit}`} />
              ) : (
                <ImagePlus className="text-slate-300" size={36} />
              )}
              {busy && (
                <span className="absolute inset-0 grid place-items-center bg-white/70">
                  <Loader2 className="animate-spin text-brand-600" />
                </span>
              )}
            </button>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm text-slate-600">Klik atau tarik gambar ke sini. JPG, PNG, atau WEBP, maks 10 MB.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={open} disabled={busy} className="btn btn-secondary btn-sm">
                  <Upload size={16} /> {value ? 'Ganti gambar' : 'Unggah gambar'}
                </button>
                {value && (
                  <button type="button" onClick={() => onChange('')} className="btn btn-ghost btn-sm text-rose-600">
                    <Trash2 size={16} /> Hapus
                  </button>
                )}
                <button type="button" onClick={() => setShowUrl(!showUrl)} className="btn btn-ghost btn-sm">
                  <Link2 size={16} /> Pakai URL
                </button>
              </div>
              {showUrl && (
                <input
                  className="input text-sm"
                  placeholder="https://… atau /images/…"
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                />
              )}
            </div>
          </div>
        )}
      </DropZone>
    </Field>
  );
};

/* ---------- File (PDF) ---------- */

export const FileInput = ({ label, help, value, onChange, notify, accept = 'application/pdf' }) => {
  const { busy, upload } = useUpload(([url]) => onChange(url), notify);
  return (
    <Field label={label} help={help}>
      <DropZone onFiles={upload} accept={accept} busy={busy} className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition">
        {({ open }) => (
          <div className="flex flex-wrap items-center gap-3">
            <span className="icon-tile icon-tile-rose">
              <FileText size={20} />
            </span>
            <div className="min-w-0 flex-1">
              {value ? (
                <a href={value} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-semibold text-brand-600 hover:underline">
                  {value}
                </a>
              ) : (
                <p className="text-sm text-slate-500">Belum ada file.</p>
              )}
            </div>
            <button type="button" onClick={open} disabled={busy} className="btn btn-secondary btn-sm">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Unggah PDF
            </button>
          </div>
        )}
      </DropZone>
    </Field>
  );
};

/* ---------- Gallery (many images) ---------- */

export const GalleryInput = ({ label, help, images = [], onChange, notify }) => {
  const { busy, upload } = useUpload((urls) => onChange([...images, ...urls]), notify);
  const move = (from, to) => onChange(moveItem(images, from, to));

  return (
    <Field label={label} help={help}>
      <DropZone onFiles={upload} accept="image/*" multiple busy={busy} className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 transition">
        {({ open }) => (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((src, i) => (
              <div key={`${src}-${i}`} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img src={src} alt={`Foto ${i + 1}`} className="size-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-slate-900/70 to-transparent p-1.5 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                  <div className="flex gap-1">
                    <IconButton label="Geser ke kiri" disabled={i === 0} onClick={() => move(i, i - 1)} light>
                      <ChevronLeft size={16} />
                    </IconButton>
                    <IconButton label="Geser ke kanan" disabled={i === images.length - 1} onClick={() => move(i, i + 1)} light>
                      <ChevronRight size={16} />
                    </IconButton>
                  </div>
                  <IconButton label="Hapus foto" onClick={() => onChange(images.filter((_, j) => j !== i))} light danger>
                    <X size={16} />
                  </IconButton>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={open}
              disabled={busy}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-500 transition hover:border-brand-300 hover:text-brand-600"
            >
              {busy ? <Loader2 className="animate-spin" /> : <ImagePlus size={24} />}
              {busy ? 'Mengunggah…' : 'Tambah foto'}
            </button>
          </div>
        )}
      </DropZone>
    </Field>
  );
};

/* ---------- Small icon button ---------- */

export const IconButton = ({ label, onClick, disabled, children, light = false, danger = false }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className={`grid size-8 place-items-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-30 ${
      light
        ? `bg-white/90 text-slate-700 shadow-sm hover:bg-white ${danger ? 'hover:text-rose-600' : ''}`
        : `text-slate-500 hover:bg-slate-100 ${danger ? 'hover:bg-rose-50 hover:text-rose-600' : 'hover:text-slate-900'}`
    }`}
  >
    {children}
  </button>
);

/* ---------- List of short texts (bullet points, courses, highlights) ---------- */

export const StringList = ({ label, help, items = [], onChange, placeholder, addLabel = 'Tambah baris', multiline = false }) => {
  const refs = useRef([]);
  const focusIndex = useRef(null);

  useEffect(() => {
    if (focusIndex.current !== null) {
      refs.current[focusIndex.current]?.focus();
      focusIndex.current = null;
    }
  });

  const update = (i, value) => onChange(items.map((item, j) => (j === i ? value : item)));
  const add = (at = items.length) => {
    focusIndex.current = at;
    onChange([...items.slice(0, at), '', ...items.slice(at)]);
  };
  const move = (from, to) => onChange(moveItem(items, from, to));

  const Control = multiline ? 'textarea' : 'input';

  return (
    <Field label={label} help={help}>
      <ol className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-2.5 w-5 shrink-0 text-right text-xs font-bold text-slate-400 tabular-nums">{i + 1}.</span>
            <Control
              ref={(el) => (refs.current[i] = el)}
              rows={multiline ? 2 : undefined}
              className={`input min-w-0 flex-1 ${multiline ? 'min-h-20 resize-y [field-sizing:content]' : ''}`}
              value={item}
              placeholder={placeholder}
              onChange={(e) => update(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && (!multiline || e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  add(i + 1);
                }
              }}
            />
            <div className="flex shrink-0 flex-col items-center pt-1 sm:flex-row">
              <IconButton label="Naikkan" disabled={i === 0} onClick={() => move(i, i - 1)}>
                <ChevronUp size={16} />
              </IconButton>
              <IconButton label="Turunkan" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                <ChevronDown size={16} />
              </IconButton>
              <IconButton label="Hapus baris" onClick={() => onChange(items.filter((_, j) => j !== i))} danger>
                <Trash2 size={16} />
              </IconButton>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => add()} className="btn btn-ghost btn-sm mt-2 text-brand-600">
        <Plus size={16} /> {addLabel}
      </button>
    </Field>
  );
};

/* ---------- Icon picker ---------- */

export const IconPicker = ({ label = 'Ikon', value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const Current = iconFor(value);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <Field label={label}>
      <div ref={ref} className="relative">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="input flex items-center gap-3 text-left">
          <span className="icon-tile size-8 rounded-lg">
            <Current size={16} />
          </span>
          <span className="flex-1 text-sm text-slate-600">Ganti ikon</span>
          <ChevronDown size={16} className="text-slate-400" />
        </button>
        {open && (
          <div className="scale-in absolute z-30 mt-2 grid w-[min(20rem,80vw)] grid-cols-6 gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
            {Object.entries(ICONS).map(([name, Icon]) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={name}
                onClick={() => {
                  onChange(name);
                  setOpen(false);
                }}
                className={`grid aspect-square place-items-center rounded-lg transition ${
                  value === name ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-600'
                }`}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        )}
      </div>
    </Field>
  );
};

/* ---------- Rich text (paragraphs, bold, italic) ---------- */

export const RichText = ({ label, help, value, onChange }) => {
  const ref = useRef(null);
  const lastValue = useRef(null);

  // Only overwrite the editor when the value changed from outside (e.g. "undo all changes").
  useEffect(() => {
    if (ref.current && value !== lastValue.current) {
      ref.current.innerHTML = sanitizeHtml(value) || '<p><br></p>';
      lastValue.current = value;
    }
  }, [value]);

  const emit = () => {
    const html = sanitizeHtml(ref.current.innerHTML);
    lastValue.current = html;
    onChange(html);
  };

  const format = (command) => {
    ref.current.focus();
    document.execCommand(command);
    emit();
  };

  return (
    <Field label={label} help={help}>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
        <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50 px-2 py-1.5">
          <IconButton label="Tebal (Ctrl+B)" onClick={() => format('bold')}>
            <Bold size={16} />
          </IconButton>
          <IconButton label="Miring (Ctrl+I)" onClick={() => format('italic')}>
            <Italic size={16} />
          </IconButton>
          <span className="ml-2 text-xs text-slate-400">Tekan Enter untuk paragraf baru</span>
        </div>
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onPaste={(e) => {
            // Paste as plain text so formatting from Word/Docs doesn't break the page.
            e.preventDefault();
            document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
          }}
          className="prose-about min-h-48 px-4 py-3 focus:outline-none"
        />
      </div>
    </Field>
  );
};

/* ---------- Repeater card (experience, training, skills) ---------- */

export const ItemCard = ({ title, subtitle, index, total, onMove, onRemove, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-2 p-3 pl-4">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500">{index + 1}</span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-slate-900">{title || 'Tanpa judul'}</span>
            {subtitle && <span className="block truncate text-[13px] text-slate-500">{subtitle}</span>}
          </span>
          <ChevronDown size={18} className={`ml-auto shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
        </button>
        <div className="flex shrink-0 items-center border-l border-slate-100 pl-1">
          <IconButton label="Naikkan" disabled={index === 0} onClick={() => onMove(index - 1)}>
            <ChevronUp size={16} />
          </IconButton>
          <IconButton label="Turunkan" disabled={index === total - 1} onClick={() => onMove(index + 1)}>
            <ChevronDown size={16} />
          </IconButton>
          {confirming ? (
            <span className="fade-in ml-1 flex items-center gap-1">
              <button type="button" onClick={onRemove} className="btn btn-sm bg-rose-600 px-2.5 text-white hover:bg-rose-700">
                Hapus
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="btn btn-ghost btn-sm px-2.5">
                Batal
              </button>
            </span>
          ) : (
            <IconButton label="Hapus item" onClick={() => setConfirming(true)} danger>
              <Trash2 size={16} />
            </IconButton>
          )}
        </div>
      </div>
      {open && <div className="fade-in space-y-5 border-t border-slate-100 p-4 sm:p-5">{children}</div>}
    </div>
  );
};
