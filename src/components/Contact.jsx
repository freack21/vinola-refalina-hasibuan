import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { waLink } from '../lib/contact';
import Sparkle from './Sparkle';

const LinkedInIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

const Contact = ({ data }) => {
  if (!data) return null;
  const methods = [
    data.email && { icon: Mail, label: 'Email', value: data.email, href: `mailto:${data.email}` },
    data.whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: data.whatsapp, href: waLink(data.whatsapp), external: true },
    data.linkedinUrl && { icon: LinkedInIcon, label: 'LinkedIn', value: data.linkedin || 'LinkedIn', href: data.linkedinUrl, external: true },
    data.location && { icon: MapPin, label: 'Lokasi', value: data.location },
  ].filter(Boolean);

  return (
    <section id="contact" className="section">
      <div className="container-x">
        <div className="ribbon-bg reveal relative overflow-hidden rounded-[2.5rem] px-6 py-14 text-center ring-1 ring-brand-100 sm:px-12 sm:py-20">
          <div className="blob -top-20 -left-16 size-72 bg-brand-200/60" />
          <div className="blob -right-16 -bottom-24 size-72 bg-sky-200/60" />
          <Sparkle className="absolute top-10 right-[12%] text-brand-300" size={26} />
          <Sparkle className="absolute bottom-12 left-[10%] text-sky-400" size={18} delay={1} />

          <div className="relative">
            <p className="accent text-lg">Mari terhubung</p>
            <h2 className="mx-auto mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-[2.6rem]">
              Senang bisa berdiskusi dan bekerja sama
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-pretty text-slate-600 sm:text-lg">
              Terbuka untuk peluang kerja, magang, maupun kolaborasi di bidang keuangan, akuntansi, dan perpajakan.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {data.email && (
                <a href={`mailto:${data.email}`} className="btn btn-primary btn-pill btn-lg w-full sm:w-auto">
                  <Mail size={18} /> Kirim email
                </a>
              )}
              {data.whatsapp && (
                <a href={waLink(data.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-pill btn-lg w-full sm:w-auto">
                  <MessageCircle size={18} /> Chat WhatsApp
                </a>
              )}
            </div>

            <ul className="mx-auto mt-12 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
              {methods.map(({ icon: Icon, label, value, href, external }) => {
                const body = (
                  <>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-b from-brand-50 to-sky-50 text-brand-600 ring-1 ring-brand-100">
                      <Icon width={18} height={18} size={18} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-500">{label}</span>
                      <span className="block truncate text-sm font-semibold text-slate-900">{value}</span>
                    </span>
                    {href && <ArrowUpRight size={16} className="ml-auto shrink-0 text-brand-300" />}
                  </>
                );
                const cls = 'flex items-center gap-3 rounded-2xl border border-white bg-white/80 p-4 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md';
                return (
                  <li key={label}>
                    {href ? (
                      <a href={href} className={cls} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
                        {body}
                      </a>
                    ) : (
                      <div className={cls}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
