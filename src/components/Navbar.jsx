import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { name: 'Tentang', href: '#about' },
  { name: 'Fokus', href: '#focus' },
  { name: 'Pendidikan', href: '#education' },
  { name: 'Pengalaman', href: '#experience' },
  { name: 'Keahlian', href: '#skills' },
  { name: 'Pelatihan', href: '#training' },
];

export const Logo = ({ name }) => (
  <a href="#home" className="flex items-center gap-2.5 text-slate-900">
    <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-100 to-sky-100 text-[15px] font-semibold text-brand-700 italic ring-1 ring-brand-200/70">
      {name?.[0] ?? 'V'}
    </span>
    <span className="text-[17px] font-bold tracking-tight">{name}</span>
  </a>
);

const Navbar = ({ name }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition duration-300 ${scrolled || open ? 'bg-white/85 shadow-[0_8px_30px_-20px_rgba(79,70,229,0.35)] backdrop-blur-md' : 'bg-transparent'}`}>
      <div className="container-x flex h-[4.25rem] items-center justify-between">
        <Logo name={name} />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 rounded-full border border-brand-100/80 bg-white/70 p-1 text-sm font-semibold backdrop-blur lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-brand-50 hover:text-brand-700">
              {link.name}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#contact" className="btn btn-primary btn-pill btn-sm hidden px-4 sm:inline-flex">
            Hubungi saya
          </a>
          <button
            type="button"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="btn btn-ghost btn-pill btn-sm lg:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Navigasi mobile" className="fade-in border-t border-brand-100/70 lg:hidden">
          <div className="container-x grid grid-cols-2 gap-2 py-4">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl bg-brand-50/60 px-4 py-3 text-center font-semibold text-slate-700 hover:bg-brand-50"
              >
                {link.name}
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary btn-pill col-span-2 mt-1">
              Hubungi saya
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
