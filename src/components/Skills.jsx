import { iconFor } from '../lib/icons';
import SectionHeading from './SectionHeading';

const SkillGroup = ({ title, description, items, tone }) => (
  <div className="card-soft reveal">
    <h3 className="text-xl font-bold tracking-tight">{title}</h3>
    <p className="accent mt-1 text-[15px]">{description}</p>
    <ul className="mt-6 flex flex-wrap gap-2.5">
      {items.map((skill) => {
        const Icon = iconFor(skill.iconName);
        return (
          <li key={skill.name} className={`pill-soft px-4 py-2 text-sm ${tone}`}>
            <Icon size={16} /> {skill.name}
          </li>
        );
      })}
    </ul>
  </div>
);

const Skills = ({ data }) => {
  if (!data) return null;
  return (
    <section id="skills" className="section ribbon-bg">
      <div className="container-x">
        <SectionHeading eyebrow="Keahlian" title="Kemampuan yang saya bawa" />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {data.technical?.length > 0 && (
            <SkillGroup title="Keahlian teknis" description="Perangkat & sistem yang saya kuasai" items={data.technical} tone="" />
          )}
          {data.soft?.length > 0 && (
            <SkillGroup title="Soft skills" description="Cara saya bekerja bersama tim" items={data.soft} tone="pill-sky" />
          )}
        </div>
      </div>
    </section>
  );
};

export default Skills;
