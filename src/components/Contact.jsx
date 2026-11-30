import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { waLink } from '../lib/contact';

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
        <div className="cta-bg reveal relative overflow-hidden rounded-3xl px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <p className="text-sm font-bold tracking-[0.14em] text-white/70 uppercase">Hubungi saya</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Mari terhubung dan bekerja sama
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-pretty text-white/80 sm:text-lg">
            Saya terbuka untuk peluang kerja, magang, diskusi, maupun kolaborasi di bidang keuangan, akuntansi, dan pajak.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {data.email && (
              <a href={`mailto:${data.email}`} className="btn btn-white btn-lg w-full sm:w-auto">
                <Mail size={18} /> Kirim email
              </a>
            )}
            {data.whatsapp && (
              <a
                href={waLink(data.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-lg w-full border border-white/30 bg-white/10 text-white hover:bg-white/20 sm:w-auto"
              >
                <MessageCircle size={18} /> Chat WhatsApp
              </a>
            )}
          </div>

          <ul className="mx-auto mt-12 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
            {methods.map(({ icon: Icon, label, value, href, external }) => {
              const body = (
                <>
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">
                    <Icon width={18} height={18} size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-white/60">{label}</span>
                    <span className="block truncate text-sm font-semibold">{value}</span>
                  </span>
                  {href && <ArrowUpRight size={16} className="ml-auto shrink-0 text-white/50" />}
                </>
              );
              const cls = 'flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur transition hover:bg-white/15';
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
    </section>
  );
};

export default Contact;
