import { useState } from 'react';
import { BookOpen, GraduationCap } from 'lucide-react';
import SectionHeading from './SectionHeading';

const Education = ({ data }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  if (!data) return null;
  const pct = Math.min(100, (parseFloat(data.gpa) / parseFloat(data.maxGpa || '4')) * 100) || 0;

  return (
    <section id="education" className="section section-alt">
      <div className="container-x">
        <SectionHeading eyebrow="Pendidikan" title="Latar belakang akademik" />

        <div className="card reveal mx-auto mt-12 max-w-4xl sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="grid size-20 shrink-0 place-items-center rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              {data.logo && !logoFailed ? (
                <img
                  src={data.logo}
                  alt={`Logo ${data.institution}`}
                  loading="lazy"
                  onError={() => setLogoFailed(true)}
                  className="size-full object-contain"
                />
              ) : (
                <GraduationCap className="text-brand-600" size={32} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <span className="chip">{data.period}</span>
              <h3 className="mt-3 text-2xl font-extrabold tracking-tight">{data.institution}</h3>
              <p className="mt-1 font-semibold text-slate-600">{data.degree}</p>

              {data.gpa && (
                <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50 p-4 sm:max-w-sm">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-slate-500">IPK</span>
                    <span className="text-2xl font-extrabold tracking-tight">
                      {data.gpa} <span className="text-sm font-bold text-slate-400">/ {data.maxGpa || '4.00'}</span>
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-accent" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )}

              {data.courses?.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <BookOpen size={16} className="text-brand-600" /> Mata kuliah unggulan
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.courses.map((course) => (
                      <span key={course} className="chip">
                        {course}
                      </span>
                    ))}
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

export default Education;
