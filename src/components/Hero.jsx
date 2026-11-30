import { ArrowRight, Check, Download, GraduationCap, MapPin } from 'lucide-react';

const Stat = ({ label, value, suffix, tone = 'brand' }) => {
  const tones = {
    brand: 'text-brand-600',
    emerald: 'text-emerald-600',
    amber: 'text-amber-600',
    sky: 'text-sky-600',
  };
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900">
        {value}
        {suffix && <span className={`ml-1 text-sm font-bold ${tones[tone]}`}>{suffix}</span>}
      </p>
    </div>
  );
};

const Hero = ({ data, education, counts, location }) => {
  if (!data) return null;
  const highlights = (data.highlights || []).filter(Boolean);

  return (
    <section id="home" className="relative overflow-hidden pb-8 lg:pb-16">
      <div className="hero-bg pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="container-x pt-14 text-center sm:pt-20">
        {data.badge && (
          <p className="pill enter">
            <GraduationCap size={15} className="text-brand-600" /> {data.badge}
          </p>
        )}

        <h1 className="enter enter-2 mx-auto mt-6 max-w-4xl text-[2.4rem] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-[4.1rem] lg:leading-[1.05]">
          {data.title1} <span className="grad-text">{data.title2}</span>
        </h1>

        {data.role && (
          <p className="enter enter-2 mt-4 text-sm font-bold tracking-[0.14em] text-slate-500 uppercase">{data.role}</p>
        )}

        <p className="enter enter-3 mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty text-slate-600 sm:text-lg">
          {data.subtitle}
        </p>

        <div className="enter enter-3 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#contact" className="btn btn-primary btn-lg w-full sm:w-auto">
            Hubungi saya <ArrowRight size={18} />
          </a>
          <a href={data.cvUrl || '/cv.pdf'} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg w-full sm:w-auto">
            <Download size={18} /> Unduh CV
          </a>
        </div>

        {highlights.length > 0 && (
          <ul className="enter enter-4 mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-slate-600">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check size={16} className="text-emerald-500" /> {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Profile "window": photo + key numbers, echoing a product screenshot frame. */}
      <div className="container-x enter enter-4 mt-14 sm:mt-16">
        <div className="frame mx-auto max-w-5xl">
          <div className="flex h-9 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-4">
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="mx-auto rounded-md border border-slate-200 bg-white px-3 py-0.5 text-[11px] font-medium text-slate-400">
              {(data.title1 || 'profil').toLowerCase()} / profil
            </span>
          </div>

          <div className="grid items-center gap-6 p-4 sm:p-6 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-8">
            <div className="relative overflow-hidden rounded-xl bg-slate-100">
              <img
                src={data.image || '/images/hero.webp'}
                alt={`Foto ${data.title1} ${data.title2}`}
                fetchPriority="high"
                decoding="async"
                width="480"
                height="560"
                className="aspect-[4/5] size-full object-cover"
              />
            </div>

            <div className="flex flex-col gap-5 text-left">
              <div>
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">Ringkasan</p>
                <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
                  {data.title1} {data.title2}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {education?.degree && <span className="chip">{education.degree}</span>}
                  {education?.institution && <span className="chip">{education.institution}</span>}
                  {location && (
                    <span className="chip gap-1">
                      <MapPin size={13} /> {location.split(',')[0]}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {education?.gpa && <Stat label="IPK" value={education.gpa} suffix={`/ ${education.maxGpa || '4.00'}`} />}
                <Stat label="Pengalaman" value={counts.experience} suffix="kegiatan" tone="emerald" />
                <Stat label="Pelatihan" value={counts.training} suffix="sertifikat" tone="amber" />
                <Stat label="Keahlian" value={counts.skills} suffix="skill" tone="sky" />
              </div>

              {education?.gpa && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Capaian akademik</span>
                    <span className="text-brand-600">
                      {Math.round((parseFloat(education.gpa) / parseFloat(education.maxGpa || '4')) * 100)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-accent"
                      style={{ width: `${Math.min(100, (parseFloat(education.gpa) / parseFloat(education.maxGpa || '4')) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
