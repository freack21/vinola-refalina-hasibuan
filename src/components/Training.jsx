import { useState } from 'react';
import { Award, Calendar } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Gallery from './Gallery';
import ImageModal from './ImageModal';

const Training = ({ data }) => {
  const [preview, setPreview] = useState(null);
  if (!data?.length) return null;

  return (
    <section id="training" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Pelatihan" title="Pelatihan & sertifikasi" lead="Belajar terus di luar kelas untuk memperdalam keahlian." />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {data.map((item, index) => (
            <article key={`${item.title}-${index}`} className="card card-hover reveal flex min-w-0 flex-col">
              <div className="flex items-start gap-4">
                <span className="icon-tile icon-tile-amber">
                  <Award size={20} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
                  {item.date && (
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-slate-500">
                      <Calendar size={14} /> {item.date}
                    </p>
                  )}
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
