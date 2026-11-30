import { useState } from 'react';
import { Calendar } from 'lucide-react';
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
          title="Magang & organisasi"
          lead="Pengalaman kerja dan kepanitiaan yang membentuk ketelitian dan kerja sama tim."
        />

        <ol className="relative mx-auto mt-14 max-w-4xl space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[21px] before:w-px before:bg-slate-200 sm:before:left-[27px]">
          {data.map((exp, index) => {
            const Icon = iconFor(exp.iconName);
            return (
              <li key={`${exp.company}-${index}`} className="reveal relative flex gap-4 sm:gap-6">
                <span className="icon-tile relative z-10 bg-white sm:size-14">
                  <Icon size={20} />
                </span>
                <article className="card card-hover min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {exp.type && <span className="chip">{exp.type}</span>}
                    {exp.date && (
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500">
                        <Calendar size={14} /> {exp.date}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-bold tracking-tight sm:text-xl">{exp.company}</h3>
                  {exp.role && <p className="mt-0.5 font-semibold text-brand-600">{exp.role}</p>}
                  {exp.points?.length > 0 && (
                    <ul className="bullet-list mt-4">
                      {exp.points.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  )}
                  <Gallery images={exp.gallery} label="Dokumentasi" alt={exp.company} onOpen={setPreview} />
                </article>
              </li>
            );
          })}
        </ol>
      </div>
      <ImageModal imageUrl={preview} onClose={() => setPreview(null)} />
    </section>
  );
};

export default Experience;
