import SkillBadge from "./SkillBadge";

type Props = {
  company: string;
  role: string;
  description: string;
  skills: string[];
  score?: number;
};

export default function JobCard({ company, role, description, skills, score }: Props) {
  return (
    <div className="bg-white rounded-xl shadow p-5 flex flex-col gap-3 border border-gray-100">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-lg text-gray-800">{role}</h3>
          <p className="text-sm text-gray-500">{company}</p>
        </div>
        {score !== undefined && (
          <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">
            {score}%
          </span>
        )}
      </div>
      <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <SkillBadge key={s} name={s} />
        ))}
      </div>
    </div>
  );
}
