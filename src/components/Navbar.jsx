import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { name: 'Tentang', href: '#about' },
  { name: 'Pendidikan', href: '#education' },
  { name: 'Pengalaman', href: '#experience' },
  { name: 'Keahlian', href: '#skills' },
  { name: 'Pelatihan', href: '#training' },
];

export const Logo = ({ name }) => (
  <a href="#home" className="flex items-center gap-2.5 font-extrabold tracking-tight text-slate-900">
    <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-sky-accent text-sm text-white shadow-[0_6px_16px_-6px_rgba(79,70,229,0.7)]">
      {name?.[0] ?? 'V'}
    </span>
    <span className="text-[17px]">{name}</span>
  </a>
);

const Navbar = ({ name }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo name={name} />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 text-sm font-semibold md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-slate-600 transition hover:text-slate-900">
              {link.name}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Hubungi saya
          </a>
          <button
            type="button"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="btn btn-ghost btn-sm md:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Navigasi mobile" className="fade-in border-t border-slate-100 bg-white md:hidden">
          <div className="container-x flex flex-col py-3">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                {link.name}
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary mt-2">
              Hubungi saya
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
