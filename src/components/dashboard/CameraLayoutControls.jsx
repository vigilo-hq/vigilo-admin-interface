
const layouts = [
  { value: "1", label: "1×1" },
  { value: "2", label: "2×2" },
  { value: "3", label: "3×3" },
  { value: "auto", label: "Auto" },
];

export default function CameraLayoutControls({ value, onChange }) {
  return (
    <div
      className="inline-flex items-center rounded-lg border border-[#2b3540] bg-[#171e25] p-1"
      role="group"
      aria-label="Camera grid layout"
    >
      {layouts.map((layout) => {
        const active = value === layout.value;

        return (
          <button
            key={layout.value}
            type="button"
            onClick={() => onChange(layout.value)}
            aria-pressed={active}
            className={`layout-button min-w-[42px] rounded-md px-3 py-1.5 text-[10px] font-medium transition-all duration-200 ${
              active
                ? "bg-[#263b40] text-[#9bd4d2] shadow-sm"
                : "text-slate-500 hover:bg-[#232c34] hover:text-slate-300"
            }`}
          >
            {layout.label}
          </button>
        );
      })}
    </div>
  );
}
