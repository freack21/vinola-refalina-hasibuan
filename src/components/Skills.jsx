import { iconFor } from '../lib/icons';
import SectionHeading from './SectionHeading';

const SkillGroup = ({ title, description, items, tone }) => (
  <div className="card reveal">
    <h3 className="text-lg font-bold tracking-tight">{title}</h3>
    <p className="mt-1 text-[15px] text-slate-600">{description}</p>
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
      {items.map((skill) => {
        const Icon = iconFor(skill.iconName);
        return (
          <li key={skill.name} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className={`icon-tile size-10 ${tone}`}>
              <Icon size={18} />
            </span>
            <span className="text-[15px] font-semibold text-slate-800">{skill.name}</span>
          </li>
        );
      })}
    </ul>
  </div>
);

const Skills = ({ data }) => {
  if (!data) return null;
  return (
    <section id="skills" className="section section-alt">
      <div className="container-x">
        <SectionHeading eyebrow="Keahlian" title="Kemampuan teknis & personal" />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {data.technical?.length > 0 && (
            <SkillGroup title="Technical skills" description="Perangkat dan sistem yang saya kuasai." items={data.technical} tone="" />
          )}
          {data.soft?.length > 0 && (
            <SkillGroup title="Soft skills" description="Cara saya bekerja bersama tim." items={data.soft} tone="icon-tile-emerald" />
          )}
        </div>
      </div>
    </section>
  );
};

export default Skills;
