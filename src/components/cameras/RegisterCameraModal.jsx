
import { useEffect, useState } from "react";
import {
  X,
  Camera,
  Check,
  Wifi,
  LoaderCircle,
  Plus,
} from "lucide-react";

const presets = [
  {
    label: "Webcam",
    id: "CAM-WEB",
    name: "Webcam",
    zone: "Control Room",
    source: "device://webcam",
  },
  {
    label: "Concourse",
    id: "CAM-CON",
    name: "Concourse Turnstiles",
    zone: "Main Concourse",
  },
  {
    label: "Escalator",
    id: "CAM-ESC",
    name: "Escalator Checkpoint",
    zone: "Escalator Area",
  },
  {
    label: "Platform",
    id: "CAM-PLT",
    name: "Platform Boarding",
    zone: "Platform 2",
  },
];

const emptyForm = {
  id: "",
  name: "",
  source: "",
  zone: "",
  floor: "Level 1 - Concourse",
  x: "150",
  y: "300",
  startStreaming: true,
  publicVisibility: false,
  heatmap: true,
  convexHulls: true,
  host: "",
  port: "554",
};

const Field = ({ label, children, className = "" }) => (
  <div className={className}>
    <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
      {label}
    </label>
    {children}
  </div>
);

const inputClass =
  "h-10 w-full rounded-lg border border-[#303943] bg-[#11171d] px-3 text-[12px] text-slate-200 outline-none transition-colors placeholder:text-slate-600 focus:border-[#4c8f91] focus:ring-2 focus:ring-[#4c8f91]/10";

export default function RegisterCameraModal({ open, onClose, onRegister }) {
  const [form, setForm] = useState(emptyForm);
  const [selectedPreset, setSelectedPreset] = useState("");
  const [pingState, setPingState] = useState("idle");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setForm(emptyForm);
      setSelectedPreset("");
      setPingState("idle");
      setErrors({});
    }
  }, [open]);

  if (!open) return null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const applyPreset = (preset) => {
    setSelectedPreset(preset.label);

    setForm((prev) => ({
      ...prev,
      id: preset.id,
      name: preset.name,
      zone: preset.zone,
      source: preset.source || prev.source,
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.id.trim()) nextErrors.id = "Camera ID is required";
    if (!form.name.trim()) nextErrors.name = "Display name is required";
    if (!form.source.trim()) nextErrors.source = "Stream source is required";
    if (!form.zone.trim()) nextErrors.zone = "Zone is required";
    if (!form.port.trim()) nextErrors.port = "Port is required";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const testConnection = () => {
    setPingState("testing");

    // Frontend-only simulation. No real ping is sent.
    setTimeout(() => {
      setPingState("success");
    }, 1200);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) return;

    onRegister({
      ...form,
      people: 0,
      status: form.startStreaming ? "Connecting" : "Offline",
      location: form.zone,
      x: Number(form.x) || 0,
      y: Number(form.y) || 0,
      port: String(form.port),
    });

    onClose();
  };

  const checkboxItems = [
    {
      key: "startStreaming",
      label: "Start streaming immediately",
      description: "Begin feed ingestion when registered",
    },
    {
      key: "publicVisibility",
      label: "Public station visibility",
      description: "Allow this feed to be marked publicly viewable",
    },
    {
      key: "heatmap",
      label: "Ground density heatmap",
      description: "Enable occupancy density visualization",
    },
    {
      key: "convexHulls",
      label: "Spatial cluster convex hulls",
      description: "Enable cluster boundary visualization",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-3 backdrop-blur-[3px] sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="camera-modal-enter flex max-h-[92vh] w-full max-w-[650px] flex-col overflow-hidden rounded-2xl border border-[#353b43] bg-[#1a2027] shadow-[0_25px_100px_rgba(0,0,0,0.5)]">

        {/* MODAL HEADER */}
        <div className="flex items-start justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#253c3d] text-[#a8d3c9]">
              <Camera size={18} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-slate-100">
                Register camera
              </h2>
              <p className="mt-1 text-[11px] text-slate-500">
                Add a monitoring point to your station
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">

            {/* PRESETS */}
            <section>
              <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
                Quick presets
              </label>

              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    type="button"
                    key={preset.label}
                    onClick={() => applyPreset(preset)}
                    className={`rounded-md border px-2.5 py-1.5 text-[10px] transition-all ${
                      selectedPreset === preset.label
                        ? "border-[#5e9996] bg-[#28413f] text-[#c6e2db]"
                        : "border-[#323943] bg-[#20262d] text-slate-400 hover:border-[#4a5965] hover:text-slate-200"
                    }`}
                  >
                    {selectedPreset === preset.label && (
                      <Check size={10} className="mr-1 inline" />
                    )}
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* CAMERA DETAILS */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Camera identifier">
                <input
                  className={inputClass}
                  placeholder="e.g. cam-platform-4"
                  value={form.id}
                  onChange={(e) => updateField("id", e.target.value)}
                />
                {errors.id && (
                  <p className="mt-1 text-[10px] text-red-400">{errors.id}</p>
                )}
              </Field>

              <Field label="Display name">
                <input
                  className={inputClass}
                  placeholder="e.g. Platform 4 — North Stairs"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                />
                {errors.name && (
                  <p className="mt-1 text-[10px] text-red-400">{errors.name}</p>
                )}
              </Field>

              <Field label="Video stream source (RTSP / HTTP / Device / File)" className="sm:col-span-2">
                <input
                  className={inputClass}
                  placeholder="rtsp://192.168.1.10:554/live or device://webcam"
                  value={form.source}
                  onChange={(e) => updateField("source", e.target.value)}
                />
                {errors.source && (
                  <p className="mt-1 text-[10px] text-red-400">{errors.source}</p>
                )}
              </Field>

              <Field label="Facility zone / area description" className="sm:col-span-2">
                <input
                  className={inputClass}
                  placeholder="e.g. Platform 4 · Sector North"
                  value={form.zone}
                  onChange={(e) => updateField("zone", e.target.value)}
                />
                {errors.zone && (
                  <p className="mt-1 text-[10px] text-red-400">{errors.zone}</p>
                )}
              </Field>
            </section>

            {/* LOCATION */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-[1.05fr_1fr]">
              <Field label="Physical floor / level">
                <select
                  className={inputClass}
                  value={form.floor}
                  onChange={(e) => updateField("floor", e.target.value)}
                >
                  <option>Level 1 - Concourse</option>
                  <option>Level 2 - Platform</option>
                  <option>Level 3 - Overbridge</option>
                  <option>Ground Floor</option>
                  <option>Basement</option>
                  <option>Other</option>
                </select>
              </Field>

              <Field label="Coordinates (X, Y in meters)">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className={inputClass}
                    type="number"
                    placeholder="X"
                    value={form.x}
                    onChange={(e) => updateField("x", e.target.value)}
                  />
                  <input
                    className={inputClass}
                    type="number"
                    placeholder="Y"
                    value={form.y}
                    onChange={(e) => updateField("y", e.target.value)}
                  />
                </div>
              </Field>
            </section>

            {/* SETTINGS */}
            <section className="space-y-1 rounded-xl border border-white/[0.06] bg-[#151b21] p-3">
              {checkboxItems.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 transition hover:bg-white/[0.025]"
                >
                  <input
                    type="checkbox"
                    checked={form[item.key]}
                    onChange={(e) => updateField(item.key, e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[#6bb8a5]"
                  />
                  <span className="min-w-0">
                    <span className="block text-[11px] text-slate-300">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-500">
                      {item.description}
                    </span>
                  </span>
                </label>
              ))}
            </section>

            {/* CONNECTION */}
            <section className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px_auto]">
              <Field label="IP host">
                <input
                  className={inputClass}
                  placeholder="e.g. 192.168.1.100"
                  value={form.host}
                  onChange={(e) => updateField("host", e.target.value)}
                />
              </Field>

              <Field label="Port">
                <input
                  className={inputClass}
                  type="number"
                  placeholder="554"
                  value={form.port}
                  onChange={(e) => updateField("port", e.target.value)}
                />
                {errors.port && (
                  <p className="mt-1 text-[10px] text-red-400">{errors.port}</p>
                )}
              </Field>

              <div className="flex items-end">
                <button
                  type="button"
                  disabled={pingState === "testing"}
                  onClick={testConnection}
                  className="flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3b454e] bg-[#242c34] px-3 text-[10px] text-slate-300 transition hover:bg-[#303a43] disabled:opacity-60"
                >
                  {pingState === "testing" ? (
                    <LoaderCircle size={12} className="animate-spin" />
                  ) : (
                    <Wifi size={12} />
                  )}
                  {pingState === "testing"
                    ? "Testing"
                    : pingState === "success"
                    ? "Test again"
                    : "Test ping"}
                </button>
              </div>
            </section>

            {/* PING RESULT */}
            {pingState === "success" && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-2.5 text-[10px] text-emerald-300">
                <Check size={13} />
                Demo connection test completed. No actual network ping was performed.
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#181e24] px-5 py-4 sm:px-6">
            <p className="hidden text-[10px] text-slate-600 sm:block">
              Fields marked by validation are required
            </p>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-white/[0.08] px-3.5 text-[11px] text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex h-9 items-center gap-2 rounded-lg bg-[#4b8581] px-3.5 text-[11px] font-medium text-[#f1f8f7] transition hover:bg-[#5a9791] active:scale-[0.98]"
              >
                <Plus size={14} />
                Register camera
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
