import { ArrowUp } from 'lucide-react';
import { Logo } from './Navbar';

const Footer = ({ name, fullName }) => (
  <footer className="border-t border-slate-200">
    <div className="container-x flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
      <Logo name={name} />
      <p className="text-sm text-slate-500">
        &copy; {new Date().getFullYear()} {fullName}
      </p>
      <a href="#home" className="btn btn-ghost btn-sm">
        Kembali ke atas <ArrowUp size={16} />
      </a>
    </div>
  </footer>
);

export default Footer;
