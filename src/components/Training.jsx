import { useState } from 'react';
import { Award } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Gallery from './Gallery';
import ImageModal from './ImageModal';

const Training = ({ data }) => {
  const [preview, setPreview] = useState(null);
  if (!data?.length) return null;

  return (
    <section id="training" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Pelatihan" title="Pelatihan & sertifikasi" lead="Terus belajar di luar kelas untuk memperdalam keahlian." />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {data.map((item, index) => (
            <article key={`${item.title}-${index}`} className="card-soft card-soft-hover reveal relative flex min-w-0 flex-col overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-300 via-violet-300 to-sky-300" />
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-b from-brand-50 to-sky-50 text-brand-600 ring-1 ring-brand-100">
                  <Award size={22} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
                  {item.date && <p className="accent mt-0.5 text-[15px]">{item.date}</p>}
                </div>
              </div>
              {item.points?.length > 0 && (
                <ul className="bullet-list mt-5 flex-1">
                  {item.points.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              )}
              <Gallery images={item.gallery} label="Sertifikat & dokumentasi" alt={item.title} onOpen={setPreview} fit="contain" />
            </article>
          ))}
        </div>
      </div>
      <ImageModal imageUrl={preview} onClose={() => setPreview(null)} />
    </section>
  );
};

export default Training;
