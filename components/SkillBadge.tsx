type Props = { name: string; variant?: "blue" | "green" | "red" | "gray" };

const colors = {
  blue: "bg-blue-100 text-blue-800 border border-blue-200",
  green: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  red: "bg-red-100 text-red-800 border border-red-200",
  gray: "bg-slate-100 text-slate-800 border border-slate-200",
};

export default function SkillBadge({ name, variant = "blue" }: Props) {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[variant]}`}>
      {name}
    </span>
  );
}
