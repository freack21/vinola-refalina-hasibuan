import { ArrowRight, Download, GraduationCap, Heart, MapPin } from 'lucide-react';
import Sparkle from './Sparkle';

const Hero = ({ data, education, location }) => {
  if (!data) return null;
  const highlights = (data.highlights || []).filter(Boolean);
  const roles = (data.role || '').split(/[·•|,]/).map((r) => r.trim()).filter(Boolean);

  return (
    <section id="home" className="soft-bg relative -mt-[4.25rem] overflow-hidden pt-[4.25rem]">
      <div className="container-x grid items-center gap-14 pt-10 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:pb-28">
        {/* Text */}
        <div className="text-center lg:text-left">
          {data.badge && (
            <p className="pill enter mx-auto lg:mx-0">
              <GraduationCap size={15} className="text-brand-600" /> {data.badge}
            </p>
          )}

          <p className="accent enter enter-2 mt-7 text-xl sm:text-2xl">Halo, saya</p>
          <h1 className="enter enter-2 mt-1 text-[2.6rem] leading-[1.05] font-extrabold tracking-tight text-balance text-slate-900 sm:text-6xl lg:text-[4.2rem]">
            {data.title1} <span className="grad-text">{data.title2}</span>
          </h1>

          {roles.length > 0 && (
            <ul className="enter enter-3 mt-6 flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="Bidang">
              {roles.map((role, i) => (
                <li key={role} className={`pill-soft ${i % 2 ? 'pill-sky' : ''}`}>
                  <Heart size={12} className="fill-current" /> {role}
                </li>
              ))}
            </ul>
          )}

          <p className="enter enter-3 mx-auto mt-6 max-w-xl text-base leading-relaxed text-pretty text-slate-600 sm:text-lg lg:mx-0">
            {data.subtitle}
          </p>

          <div className="enter enter-4 mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a href="#contact" className="btn btn-primary btn-pill btn-lg w-full sm:w-auto">
              Hubungi saya <ArrowRight size={18} />
            </a>
            <a href={data.cvUrl || '/cv.pdf'} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-pill btn-lg w-full sm:w-auto">
              <Download size={18} /> Unduh CV
            </a>
          </div>

          {highlights.length > 0 && (
            <ul className="enter enter-4 mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium text-slate-600 lg:justify-start">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Sparkle size={12} className="text-brand-500" /> {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Portrait in an arch, with soft blobs and floating notes */}
        <div className="enter enter-3 relative mx-auto w-full max-w-[22rem] sm:max-w-[25rem]">
          <div className="blob -top-6 -left-10 size-56 bg-brand-200/70" />
          <div className="blob -right-8 bottom-10 size-56 bg-sky-200/70" />
          <Sparkle className="absolute -top-2 right-6 z-20 text-brand-300" size={26} />
          <Sparkle className="absolute bottom-24 -left-5 z-20 text-sky-400" size={18} delay={1.2} />

          <div className="arch relative z-10 bg-gradient-to-b from-brand-100 via-white to-sky-100 p-3 shadow-[0_40px_80px_-40px_rgba(79,70,229,0.55)]">
            <div className="arch overflow-hidden bg-brand-50">
              <img
                src={data.image || '/images/hero.webp'}
                alt={`Foto ${data.title1} ${data.title2}`}
                fetchPriority="high"
                decoding="async"
                width="400"
                height="520"
                className="aspect-[4/5.2] w-full object-cover"
              />
            </div>
          </div>

          {education?.gpa && (
            <div className="float-slow absolute top-[18%] -left-4 z-20 rounded-2xl border border-brand-100 bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:-left-12">
              <p className="text-xs font-semibold text-slate-500">IPK</p>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                {education.gpa}
                <span className="text-sm font-bold text-brand-500"> / {education.maxGpa || '4.00'}</span>
              </p>
            </div>
          )}

          {(education?.degree || location) && (
            <div className="float-slow absolute -right-3 bottom-[12%] z-20 max-w-[13rem] rounded-2xl border border-sky-100 bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:-right-10" style={{ animationDelay: '1.5s' }}>
              {education?.degree && <p className="text-sm font-bold text-slate-900">{education.degree}</p>}
              {education?.institution && <p className="text-xs font-medium text-slate-500">{education.institution}</p>}
              {location && (
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-sky-600">
                  <MapPin size={12} /> {location.split(',')[0]}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
