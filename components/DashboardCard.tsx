import { ReactNode } from "react";

type Props = {
  title: string;
  value: string | number;
  icon?: ReactNode;
  color?: string;
};

export default function DashboardCard({ title, value, icon, color = "bg-blue-600" }: Props) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
      {icon && (
        <div className={`${color} text-white p-3 rounded-xl shrink-0`}>{icon}</div>
      )}
      <div>
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
