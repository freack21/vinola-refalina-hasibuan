import { useMemo } from 'react';
import { sanitizeHtml } from '../lib/html';
import Sparkle from './Sparkle';

const About = ({ data }) => {
  const html = useMemo(() => sanitizeHtml(data?.text), [data?.text]);
  if (!data) return null;

  return (
    <section id="about" className="section relative overflow-hidden">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="reveal relative mx-auto w-full max-w-sm lg:max-w-none">
          <div className="absolute inset-0 translate-x-5 translate-y-5 rounded-[2.5rem] bg-gradient-to-br from-brand-100 to-sky-100" />
          <img
            src={data.image || '/images/about.webp'}
            alt="Foto tentang saya"
            loading="lazy"
            decoding="async"
            width="520"
            height="600"
            className="relative aspect-[5/6] w-full rounded-[2.5rem] object-cover shadow-[0_30px_70px_-35px_rgba(79,70,229,0.5)]"
          />
          <Sparkle className="absolute -top-4 -right-2 text-sky-400" size={28} />
        </div>

        <div className="reveal">
          <p className="accent flex items-center gap-2 text-lg">
            <Sparkle size={14} className="text-brand-300" /> Tentang saya
          </p>
          <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-[2.6rem]">
            {data.heading || 'Teliti, analitis, dan siap berkontribusi'}
          </h2>
          <div className="prose-about mt-6" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </section>
  );
};

export default About;
