import { useState } from 'react';
import { BookOpen, GraduationCap } from 'lucide-react';
import SectionHeading from './SectionHeading';

const Education = ({ data }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  if (!data) return null;

  return (
    <section id="education" className="section ribbon-bg">
      <div className="container-x">
        <SectionHeading eyebrow="Pendidikan" title="Latar belakang akademik" />

        <div className="card-soft reveal mx-auto mt-14 max-w-4xl">
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
              <div className="grid size-20 shrink-0 place-items-center rounded-full bg-white p-3 shadow-sm ring-1 ring-brand-100">
                {data.logo && !logoFailed ? (
                  <img src={data.logo} alt={`Logo ${data.institution}`} loading="lazy" onError={() => setLogoFailed(true)} className="size-full object-contain" />
                ) : (
                  <GraduationCap className="text-brand-600" size={30} />
                )}
              </div>
              <div>
                <span className="pill-soft">{data.period}</span>
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight">{data.institution}</h3>
                <p className="accent mt-1 text-lg">{data.degree}</p>
              </div>
            </div>

            {data.gpa && (
              <div className="mx-auto grid size-36 place-items-center rounded-full bg-gradient-to-br from-brand-50 to-sky-50 text-center ring-1 ring-brand-100">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">IPK</p>
                  <p className="text-4xl font-extrabold tracking-tight text-slate-900">{data.gpa}</p>
                  <p className="text-sm font-semibold text-brand-500">dari {data.maxGpa || '4.00'}</p>
                </div>
              </div>
            )}
          </div>

          {data.courses?.length > 0 && (
            <div className="mt-8 border-t border-brand-100/70 pt-7">
              <p className="flex items-center justify-center gap-2 text-sm font-bold text-slate-800 sm:justify-start">
                <BookOpen size={16} className="text-brand-500" /> Mata kuliah unggulan
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                {data.courses.map((course, i) => (
                  <span key={course} className={`pill-soft ${i % 2 ? 'pill-sky' : ''}`}>
                    {course}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Education;
