import { iconFor } from '../lib/icons';
import SectionHeading from './SectionHeading';

const TONES = [
  'from-brand-50 to-white text-brand-600 ring-brand-100',
  'from-sky-50 to-white text-sky-600 ring-sky-100',
  'from-violet-50 to-white text-violet-600 ring-violet-100',
];

const Focus = ({ data }) => {
  if (!data?.length) return null;
  return (
    <section id="focus" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Fokus karier" title="Finance, Accounting & Tax" lead="Bidang yang ingin saya tekuni dan kembangkan secara profesional." />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {data.map((item, i) => {
            const Icon = iconFor(item.iconName);
            return (
              <article key={`${item.title}-${i}`} className="card-soft card-soft-hover reveal text-center">
                <span className={`mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-b ring-1 ${TONES[i % TONES.length]}`}>
                  <Icon size={26} />
                </span>
                <h3 className="mt-5 text-xl font-bold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Focus;
