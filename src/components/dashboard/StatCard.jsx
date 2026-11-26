
import { ArrowUpRight } from "lucide-react";

const accentStyles = {
  cyan: {
    icon: "bg-cyan-500/10 text-cyan-400",
    value: "text-cyan-400",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-400",
    value: "text-emerald-400",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-400",
    value: "text-amber-400",
  },
  violet: {
    icon: "bg-violet-500/10 text-violet-400",
    value: "text-violet-400",
  },
  blue: {
    icon: "bg-blue-500/10 text-blue-400",
    value: "text-blue-400",
  },
};

export default function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  accent = "cyan",
}) {
  const style = accentStyles[accent] || accentStyles.cyan;

  return (
    <article className="stat-card group rounded-xl border border-[#27313b] bg-[#181f27] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3b4856] hover:bg-[#1b232c]">
      <div className="flex items-center justify-between">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${style.icon}`}>
          <Icon size={15} strokeWidth={1.8} />
        </div>

        <ArrowUpRight
          size={13}
          className="text-slate-600 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-400"
        />
      </div>

      <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.08em] text-slate-500">
        {label}
      </p>

      <div className={`mt-1 text-[23px] font-semibold tracking-tight ${style.value}`}>
        {value}
      </div>

      <p className="mt-1 truncate text-[10px] text-slate-500">
        {detail}
      </p>
    </article>
  );
}
