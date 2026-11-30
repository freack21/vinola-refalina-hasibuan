const SectionHeading = ({ eyebrow, title, lead, align = 'center' }) => (
  <div className={`reveal max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h2 className="heading-2">{title}</h2>
    {lead && <p className="lead">{lead}</p>}
  </div>
);

export default SectionHeading;
