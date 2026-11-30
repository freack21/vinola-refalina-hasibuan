import { ImageIcon } from 'lucide-react';

const Gallery = ({ images, label, alt, onOpen, fit = 'cover' }) => {
  if (!images?.length) return null;
  return (
    <div className="mt-6 border-t border-brand-100/70 pt-5">
      <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase">
        <ImageIcon size={14} /> {label}
      </p>
      <div className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => onOpen(src)}
            aria-label={`Perbesar foto ${i + 1}: ${alt}`}
            className="group relative aspect-[4/3] w-40 shrink-0 snap-start cursor-zoom-in overflow-hidden rounded-2xl border border-brand-100 bg-brand-50/40 sm:w-48"
          >
            <img
              src={src}
              alt={`${alt} (${i + 1})`}
              loading="lazy"
              decoding="async"
              className={`size-full transition duration-500 group-hover:scale-105 ${fit === 'contain' ? 'object-contain p-1' : 'object-cover'}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
