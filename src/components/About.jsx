import { useMemo } from 'react';
import { sanitizeHtml } from '../lib/html';

const About = ({ data }) => {
  const html = useMemo(() => sanitizeHtml(data?.text), [data?.text]);
  if (!data) return null;

  return (
    <section id="about" className="section">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="reveal order-2 lg:order-1">
          <div className="frame p-2">
            <img
              src={data.image || '/images/about.webp'}
              alt="Foto tentang saya"
              loading="lazy"
              decoding="async"
              width="560"
              height="440"
              className="aspect-[5/4] w-full rounded-xl object-cover"
            />
          </div>
        </div>

        <div className="reveal order-1 lg:order-2">
          <p className="eyebrow">Tentang saya</p>
          <h2 className="heading-2">{data.heading || 'Teliti, analitis, dan siap berkontribusi'}</h2>
          <div className="prose-about mt-6" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </section>
  );
};

export default About;
