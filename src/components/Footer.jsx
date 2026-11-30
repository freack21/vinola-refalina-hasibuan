import { ArrowUp } from 'lucide-react';
import { Logo } from './Navbar';

const Footer = ({ name, fullName }) => (
  <footer className="border-t border-brand-100/70">
    <div className="container-x flex flex-col items-center gap-4 py-10 text-center">
      <Logo name={name} />
      <p className="accent">Terima kasih telah berkunjung</p>
      <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} {fullName}</p>
      <a href="#home" className="btn btn-ghost btn-pill btn-sm">
        Kembali ke atas <ArrowUp size={16} />
      </a>
    </div>
  </footer>
);

export default Footer;
