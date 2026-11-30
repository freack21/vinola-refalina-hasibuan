import { useState } from 'react';
import { iconFor } from '../lib/icons';
import SectionHeading from './SectionHeading';
import Gallery from './Gallery';
import ImageModal from './ImageModal';

const Experience = ({ data }) => {
  const [preview, setPreview] = useState(null);
  if (!data?.length) return null;

  return (
    <section id="experience" className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow="Pengalaman"
          title="Perjalanan profesional"
          lead="Magang dan kepanitiaan yang mengasah ketelitian, tanggung jawab, dan kerja sama tim."
        />

        <div className="mx-auto mt-14 max-w-4xl space-y-6">
          {data.map((exp, index) => {
            const Icon = iconFor(exp.iconName);
            return (
              <article key={`${exp.company}-${index}`} className="card-soft card-soft-hover reveal grid gap-6 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8">
                <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-4 md:border-r md:border-brand-100/70 md:pr-6">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-full ring-1 ${index % 2 ? 'bg-sky-50 text-sky-600 ring-sky-100' : 'bg-brand-50 text-brand-600 ring-brand-100'}`}>
                    <Icon size={20} />
                  </span>
                  <div>
                    {exp.date && <p className="accent text-[15px]">{exp.date}</p>}
                    {exp.type && <p className="mt-0.5 text-xs font-bold tracking-wider text-slate-400 uppercase">{exp.type}</p>}
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-xl font-bold tracking-tight">{exp.company}</h3>
                  {exp.role && <p className="mt-1 font-semibold text-brand-600">{exp.role}</p>}
                  {exp.points?.length > 0 && (
                    <ul className="bullet-list mt-4">
                      {exp.points.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  )}
                  <Gallery images={exp.gallery} label="Dokumentasi" alt={exp.company} onOpen={setPreview} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <ImageModal imageUrl={preview} onClose={() => setPreview(null)} />
    </section>
  );
};

export default Experience;
