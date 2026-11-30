import Sparkle from './Sparkle';

const SectionHeading = ({ eyebrow, title, lead, align = 'center' }) => {
  const center = align === 'center';
  return (
    <div className={`reveal max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && (
        <p className={`accent flex items-center gap-2 text-lg ${center ? 'justify-center' : ''}`}>
          <Sparkle size={14} className="text-brand-300" /> {eyebrow}
        </p>
      )}
      <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-balance text-slate-900 sm:text-[2.6rem]">{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
};

export default SectionHeading;
