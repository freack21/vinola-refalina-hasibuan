import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award, Briefcase, CircleAlert, Sparkles, CircleCheck, ExternalLink, GraduationCap, Home, Loader2, LogOut, Mail, Plus,
  RotateCcw, Save, User, Wrench,
} from 'lucide-react';
import { useData } from '../context/useData';
import { moveItem } from '../lib/list';
import { DEFAULT_FOCUS } from '../lib/defaults';
import { logout, saveData, SessionExpiredError } from '../lib/adminApi';
import { waLink } from '../lib/contact';
import {
  FileInput, GalleryInput, IconPicker, ImageInput, ItemCard, RichText, StringList, TextArea, TextInput,
} from '../components/admin/Fields';

const SECTIONS = [
  { id: 'hero', label: 'Beranda', icon: Home, description: 'Nama, kalimat pembuka, foto utama, dan CV. Bagian paling atas website.' },
  { id: 'about', label: 'Tentang saya', icon: User, description: 'Cerita singkat tentang diri kamu dan foto pendamping.' },
  { id: 'focus', label: 'Fokus karier', icon: Sparkles, description: 'Bidang yang ingin kamu tekuni (mis. Finance, Accounting, Tax). Tampil sebagai 3 kartu.' },
  { id: 'education', label: 'Pendidikan', icon: GraduationCap, description: 'Kampus, jurusan, IPK, dan mata kuliah unggulan.' },
  { id: 'experience', label: 'Pengalaman', icon: Briefcase, description: 'Magang, kerja, dan kepanitiaan. Urutan di sini = urutan di website.' },
  { id: 'skills', label: 'Keahlian', icon: Wrench, description: 'Technical skills dan soft skills beserta ikonnya.' },
  { id: 'training', label: 'Pelatihan', icon: Award, description: 'Kursus, webinar, dan sertifikat beserta fotonya.' },
  { id: 'contact', label: 'Kontak', icon: Mail, description: 'Email, WhatsApp, LinkedIn, dan lokasi di bagian bawah website.' },
];

const EXPERIENCE_TYPES = ['Magang', 'Kepanitiaan', 'Organisasi', 'Pekerjaan', 'Freelance', 'Volunteer'];

const clone = (value) => JSON.parse(JSON.stringify(value));

/* ---------- Section editors ---------- */

const HeroEditor = ({ value, set, notify }) => (
  <div className="space-y-6">
    <div className="grid gap-5 sm:grid-cols-2">
      <TextInput label="Nama depan" value={value.title1} onChange={(v) => set({ title1: v })} help="Tampil hitam." />
      <TextInput label="Nama belakang" value={value.title2} onChange={(v) => set({ title2: v })} help="Tampil dengan warna gradasi." />
    </div>
    <TextInput
      label="Label kecil di atas nama"
      value={value.badge}
      onChange={(v) => set({ badge: v })}
      placeholder="Fresh Graduate · S1 Akuntansi"
      help="Kosongkan jika tidak perlu."
    />
    <TextInput label="Bidang / peran" value={value.role} onChange={(v) => set({ role: v })} placeholder="Finance · Accounting · Tax" />
    <TextArea
      label="Kalimat pembuka"
      value={value.subtitle}
      onChange={(v) => set({ subtitle: v })}
      rows={3}
      maxLength={260}
      help="1–2 kalimat yang menjelaskan siapa kamu."
    />
    <StringList
      label="Poin unggulan (dengan centang hijau)"
      items={value.highlights || []}
      onChange={(v) => set({ highlights: v })}
      placeholder="Contoh: IPK 3.80 / 4.00"
      addLabel="Tambah poin"
      help="Paling bagus 2–3 poin singkat."
    />
    <ImageInput label="Foto utama" value={value.image} onChange={(v) => set({ image: v })} notify={notify} aspect="aspect-[4/5]" help="Foto potret (tegak) paling bagus." />
    <FileInput label="File CV (PDF)" value={value.cvUrl || '/cv.pdf'} onChange={(v) => set({ cvUrl: v })} notify={notify} help="Dibuka saat pengunjung klik tombol “Unduh CV”." />
  </div>
);

const AboutEditor = ({ value, set, notify }) => (
  <div className="space-y-6">
    <TextInput label="Judul" value={value.heading} onChange={(v) => set({ heading: v })} placeholder="Teliti, analitis, dan siap berkontribusi" />
    <RichText
      label="Cerita tentang kamu"
      value={value.text}
      onChange={(v) => set({ text: v })}
      help="Pilih kata lalu klik B untuk menebalkan. Teks yang ditempel dari Word otomatis dibersihkan."
    />
    <ImageInput label="Foto pendamping" value={value.image} onChange={(v) => set({ image: v })} notify={notify} />
  </div>
);

const EducationEditor = ({ value, set, notify }) => (
  <div className="space-y-6">
    <div className="grid gap-5 sm:grid-cols-2">
      <TextInput label="Nama kampus" value={value.institution} onChange={(v) => set({ institution: v })} />
      <TextInput label="Jurusan / gelar" value={value.degree} onChange={(v) => set({ degree: v })} placeholder="S1 Akuntansi" />
      <TextInput label="Periode" value={value.period} onChange={(v) => set({ period: v })} placeholder="2022 - 2026" />
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="IPK" value={value.gpa} onChange={(v) => set({ gpa: v })} inputMode="decimal" placeholder="3.80" />
        <TextInput label="Skala IPK" value={value.maxGpa} onChange={(v) => set({ maxGpa: v })} inputMode="decimal" placeholder="4.00" />
      </div>
    </div>
    <ImageInput label="Logo kampus" value={value.logo} onChange={(v) => set({ logo: v })} notify={notify} aspect="aspect-square" fit="object-contain p-3" />
    <StringList
      label="Mata kuliah unggulan"
      items={value.courses || []}
      onChange={(v) => set({ courses: v })}
      placeholder="Nama mata kuliah"
      addLabel="Tambah mata kuliah"
      help="Tekan Enter untuk langsung menambah baris berikutnya."
    />
  </div>
);

const ExperienceEditor = ({ value, onChange, notify }) => {
  const update = (i, patch) => onChange(value.map((item, j) => (j === i ? { ...item, ...patch } : item)));
  const add = () =>
    onChange([...value, { type: 'Magang', iconName: 'Briefcase', company: '', role: '', date: '', points: [''], gallery: [] }]);

  return (
    <div className="space-y-3">
      <datalist id="experience-types">
        {EXPERIENCE_TYPES.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      {value.map((exp, i) => (
        <ItemCard
          key={i}
          index={i}
          total={value.length}
          title={exp.company}
          subtitle={[exp.role, exp.date].filter(Boolean).join(' · ')}
          onMove={(to) => onChange(moveItem(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
          defaultOpen={!exp.company}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label="Perusahaan / organisasi / acara" value={exp.company} onChange={(v) => update(i, { company: v })} className="sm:col-span-2" />
            <TextInput label="Posisi / divisi" value={exp.role} onChange={(v) => update(i, { role: v })} />
            <TextInput label="Waktu" value={exp.date} onChange={(v) => update(i, { date: v })} placeholder="Juli - Agustus 2025" />
            <TextInput label="Jenis" value={exp.type} onChange={(v) => update(i, { type: v })} list="experience-types" help="Pilih dari daftar atau ketik sendiri." />
            <IconPicker value={exp.iconName} onChange={(v) => update(i, { iconName: v })} />
          </div>
          <StringList
            label="Apa yang kamu kerjakan"
            items={exp.points || []}
            onChange={(v) => update(i, { points: v })}
            placeholder="Contoh: Memproses 20–30 faktur pajak per hari…"
            addLabel="Tambah poin"
            multiline
            help="Satu poin per baris. Ctrl+Enter untuk menambah poin baru."
          />
          <GalleryInput label="Foto dokumentasi" images={exp.gallery || []} onChange={(v) => update(i, { gallery: v })} notify={notify} help="Bisa pilih beberapa foto sekaligus. Urutan bisa digeser." />
        </ItemCard>
      ))}
      <button type="button" onClick={add} className="btn btn-secondary w-full border-dashed">
        <Plus size={18} /> Tambah pengalaman
      </button>
    </div>
  );
};

const SkillList = ({ title, help, items, onChange }) => {
  const update = (i, patch) => onChange(items.map((item, j) => (j === i ? { ...item, ...patch } : item)));
  return (
    <div>
      <h3 className="font-bold text-slate-900">{title}</h3>
      <p className="field-help mt-0.5 mb-3">{help}</p>
      <div className="space-y-3">
        {items.map((skill, i) => (
          <ItemCard
            key={i}
            index={i}
            total={items.length}
            title={skill.name}
            onMove={(to) => onChange(moveItem(items, i, to))}
            onRemove={() => onChange(items.filter((_, j) => j !== i))}
            defaultOpen={!skill.name}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Nama keahlian" value={skill.name} onChange={(v) => update(i, { name: v })} />
              <IconPicker value={skill.iconName} onChange={(v) => update(i, { iconName: v })} />
            </div>
          </ItemCard>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...items, { name: '', iconName: 'Sparkles' }])} className="btn btn-ghost btn-sm mt-2 text-brand-600">
        <Plus size={16} /> Tambah keahlian
      </button>
    </div>
  );
};

const SkillsEditor = ({ value, set }) => (
  <div className="space-y-8">
    <SkillList title="Technical skills" help="Software, sistem, dan alat yang kamu kuasai." items={value.technical || []} onChange={(v) => set({ technical: v })} />
    <SkillList title="Soft skills" help="Sifat dan cara kerja kamu." items={value.soft || []} onChange={(v) => set({ soft: v })} />
  </div>
);

const TrainingEditor = ({ value, onChange, notify }) => {
  const update = (i, patch) => onChange(value.map((item, j) => (j === i ? { ...item, ...patch } : item)));
  return (
    <div className="space-y-3">
      {value.map((item, i) => (
        <ItemCard
          key={i}
          index={i}
          total={value.length}
          title={item.title}
          subtitle={item.date}
          onMove={(to) => onChange(moveItem(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
          defaultOpen={!item.title}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label="Nama pelatihan" value={item.title} onChange={(v) => update(i, { title: v })} />
            <TextInput label="Waktu" value={item.date} onChange={(v) => update(i, { date: v })} placeholder="April 2025" />
          </div>
          <StringList
            label="Yang dipelajari"
            items={item.points || []}
            onChange={(v) => update(i, { points: v })}
            addLabel="Tambah poin"
            multiline
            help="Ctrl+Enter untuk menambah poin baru."
          />
          <GalleryInput label="Sertifikat & dokumentasi" images={item.gallery || []} onChange={(v) => update(i, { gallery: v })} notify={notify} />
        </ItemCard>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { title: '', date: '', points: [''], gallery: [] }])}
        className="btn btn-secondary w-full border-dashed"
      >
        <Plus size={18} /> Tambah pelatihan
      </button>
    </div>
  );
};

const FocusEditor = ({ value, onChange }) => {
  const update = (i, patch) => onChange(value.map((item, j) => (j === i ? { ...item, ...patch } : item)));
  return (
    <div className="space-y-3">
      {value.map((item, i) => (
        <ItemCard
          key={i}
          index={i}
          total={value.length}
          title={item.title}
          subtitle={item.description}
          onMove={(to) => onChange(moveItem(value, i, to))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))}
          defaultOpen={!item.title}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label="Bidang" value={item.title} onChange={(v) => update(i, { title: v })} placeholder="Finance" />
            <IconPicker value={item.iconName} onChange={(v) => update(i, { iconName: v })} />
          </div>
          <TextArea label="Penjelasan singkat" value={item.description} onChange={(v) => update(i, { description: v })} rows={3} maxLength={180} />
        </ItemCard>
      ))}
      <button type="button" onClick={() => onChange([...value, { title: '', iconName: 'Sparkles', description: '' }])} className="btn btn-secondary w-full border-dashed">
        <Plus size={18} /> Tambah bidang
      </button>
      <p className="field-help">Paling bagus 3 bidang supaya rapi dalam satu baris.</p>
    </div>
  );
};

const ContactEditor = ({ value, set }) => (
  <div className="grid gap-5 sm:grid-cols-2">
    <TextInput label="Email" type="email" value={value.email} onChange={(v) => set({ email: v })} />
    <TextInput
      label="Nomor WhatsApp"
      value={value.whatsapp}
      onChange={(v) => set({ whatsapp: v })}
      placeholder="0895 0653 4108"
      help={value.whatsapp ? `Link otomatis: ${waLink(value.whatsapp)}` : 'Boleh pakai 08… atau +62…'}
    />
    <TextInput label="Nama di LinkedIn" value={value.linkedin} onChange={(v) => set({ linkedin: v })} />
    <TextInput label="Link profil LinkedIn" type="url" value={value.linkedinUrl} onChange={(v) => set({ linkedinUrl: v })} placeholder="https://www.linkedin.com/in/…" />
    <TextInput label="Lokasi" value={value.location} onChange={(v) => set({ location: v })} className="sm:col-span-2" placeholder="Pekanbaru, Riau, Indonesia" />
  </div>
);

/* ---------- Dashboard ---------- */

const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(onClose, toast.type === 'error' ? 7000 : 3500);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  if (!toast) return null;
  const ok = toast.type === 'success';
  return (
    <div role="status" className="fade-in fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:right-6 sm:left-auto">
      {ok ? <CircleCheck className="shrink-0 text-emerald-500" /> : <CircleAlert className="shrink-0 text-rose-500" />}
      <p className="text-sm font-medium text-slate-700">{toast.message}</p>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { data, source, error, refetchData } = useData();
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(null);
  const [active, setActive] = useState('hero');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, message) => setToast({ type, message, at: Date.now() }), []);

  // Edit only data that came from the server, never the copy bundled into the site.
  useEffect(() => {
    if (source === 'api' && data && draft === null) {
      // Older content has no "focus" yet: start from the defaults the site shows.
      const initial = { ...clone(data), focus: data.focus ?? clone(DEFAULT_FOCUS) };
      setDraft(initial);
      setSaved(JSON.stringify(initial));
    }
  }, [data, source, draft]);

  const dirty = draft !== null && JSON.stringify(draft) !== saved;
  const dirtySections = useMemo(() => {
    if (!dirty) return new Set();
    const before = JSON.parse(saved);
    return new Set(SECTIONS.filter((s) => JSON.stringify(before[s.id]) !== JSON.stringify(draft[s.id])).map((s) => s.id));
  }, [dirty, draft, saved]);

  const handleSave = useCallback(async () => {
    if (!dirty || saving) return;
    setSaving(true);
    try {
      await saveData(draft);
      setSaved(JSON.stringify(draft));
      notify('success', 'Perubahan tersimpan dan sudah tampil di website.');
      refetchData();
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        notify('error', `${err.message} Perubahan kamu masih ada di halaman ini — masuk lagi di tab baru, lalu klik Simpan.`);
      } else {
        notify('error', err.message);
      }
    } finally {
      setSaving(false);
    }
  }, [dirty, saving, draft, notify, refetchData]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    const onLeave = (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, [handleSave, dirty]);

  const handleLogout = async () => {
    if (dirty && !window.confirm('Ada perubahan yang belum disimpan. Tetap keluar?')) return;
    await logout();
    navigate('/admin/login', { replace: true });
  };

  if (draft === null) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center">
        {error ? (
          <div className="card max-w-sm">
            <CircleAlert className="mx-auto text-rose-500" size={32} />
            <p className="mt-3 font-semibold">{error}</p>
            <p className="mt-1 text-sm text-slate-500">CMS butuh server agar perubahan bisa disimpan.</p>
            <button type="button" onClick={refetchData} className="btn btn-primary btn-sm mt-4">
              Coba lagi
            </button>
          </div>
        ) : (
          <Loader2 className="animate-spin text-brand-600" size={32} />
        )}
      </div>
    );
  }

  const section = SECTIONS.find((s) => s.id === active);
  const setSection = (id) => (patch) => setDraft((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  const setList = (id) => (list) => setDraft((prev) => ({ ...prev, [id]: list }));

  const editors = {
    hero: <HeroEditor value={draft.hero} set={setSection('hero')} notify={notify} />,
    about: <AboutEditor value={draft.about} set={setSection('about')} notify={notify} />,
    focus: <FocusEditor value={draft.focus} onChange={setList('focus')} />,
    education: <EducationEditor value={draft.education} set={setSection('education')} notify={notify} />,
    experience: <ExperienceEditor value={draft.experience} onChange={setList('experience')} notify={notify} />,
    skills: <SkillsEditor value={draft.skills} set={setSection('skills')} />,
    training: <TrainingEditor value={draft.training} onChange={setList('training')} notify={notify} />,
    contact: <ContactEditor value={draft.contact} set={setSection('contact')} />,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar: always shows whether there is something to save. */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-sky-accent text-sm font-extrabold text-white">
            {draft.hero?.title1?.[0] ?? 'V'}
          </span>
          <div className="min-w-0">
            <p className="hidden text-sm font-extrabold tracking-tight sm:block">CMS Portofolio</p>
            <p className={`flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${dirty ? 'text-amber-600' : 'text-emerald-600'}`}>
              <span className={`size-1.5 shrink-0 rounded-full ${dirty ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              <span className="sm:hidden">{dirty ? 'Belum disimpan' : 'Tersimpan'}</span>
              <span className="hidden sm:inline">{dirty ? 'Ada perubahan belum disimpan' : 'Semua perubahan tersimpan'}</span>
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {dirty && (
              <button type="button" onClick={() => setDraft(JSON.parse(saved))} className="btn btn-ghost btn-sm hidden sm:inline-flex" title="Kembalikan ke versi tersimpan">
                <RotateCcw size={16} /> Batalkan
              </button>
            )}
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" title="Buka website di tab baru">
              <ExternalLink size={16} /> <span className="hidden sm:inline">Lihat website</span>
            </a>
            <button type="button" onClick={handleSave} disabled={!dirty || saving} className="btn btn-primary btn-sm" title="Simpan (Ctrl+S)">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Simpan
            </button>
            <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm" title="Keluar">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:py-8">
        {/* Section navigation: sidebar on desktop, scrollable tabs on mobile. */}
        <nav aria-label="Bagian website" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActive(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active === id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active === id ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
              }`}
            >
              <span className={`icon-tile size-8 rounded-lg ${active === id ? '' : 'bg-slate-100 text-slate-500 ring-slate-200'}`}>
                <Icon size={16} />
              </span>
              {label}
              {dirtySections.has(id) && <span className="ml-auto size-2 rounded-full bg-amber-500" title="Belum disimpan" />}
            </button>
          ))}
          <p className="mt-4 hidden rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-500 lg:block">
            <strong className="text-slate-700">Tips:</strong> tekan <kbd className="rounded border border-slate-200 bg-slate-50 px-1">Ctrl</kbd>+
            <kbd className="rounded border border-slate-200 bg-slate-50 px-1">S</kbd> untuk menyimpan. Titik oranye = bagian yang belum disimpan.
          </p>
        </nav>

        <main className="min-w-0">
          <div className="card sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{section.label}</h1>
              <p className="mt-1 text-[15px] text-slate-600">{section.description}</p>
            </div>
            {editors[active]}
          </div>
        </main>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default AdminDashboard;
