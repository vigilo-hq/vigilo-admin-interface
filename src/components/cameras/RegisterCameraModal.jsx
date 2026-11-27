import { useEffect, useState } from "react";
import {
  X,
  Camera,
  Check,
  Wifi,
  LoaderCircle,
  Plus,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { api } from "../../services/api";

const presets = [
  {
    label: "Webcam (Index 0)",
    id: "cam-webcam-0",
    name: "Integrated Camera",
    zone: "Station Control Room",
    source: "0",
    host: "localhost",
    port: "8000",
    lat: "22.5726",
    lon: "88.3639",
  },
  {
    label: "IP Phone Stream",
    id: "cam-phone-1",
    name: "Phone Camera Stream",
    zone: "Station Concourse",
    source: "http://192.168.29.193:8080/video",
    host: "192.168.29.193",
    port: "8080",
    lat: "22.5675",
    lon: "88.3705",
  },
  {
    label: "Concourse RTSP",
    id: "cam-concourse-01",
    name: "Concourse Turnstiles",
    zone: "Main Concourse • Gate South",
    source: "rtsp://192.168.1.100:554/live",
    host: "192.168.1.100",
    port: "554",
    lat: "22.5690",
    lon: "88.3680",
  },
  {
    label: "Platform 1 CCTV",
    id: "cam-platform-1",
    name: "Platform 1 Boarding",
    zone: "Platform 1 • Track 3",
    source: "rtsp://192.168.1.101:554/live",
    host: "192.168.1.101",
    port: "554",
    lat: "22.5700",
    lon: "88.3695",
  },
];

const emptyForm = {
  id: "",
  name: "",
  source: "",
  zone: "",
  floor: "Level 1 - Concourse",
  lat: "",
  lon: "",
  x: "150",
  y: "300",
  startStreaming: true,
  publicVisibility: true,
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
  const [pingState, setPingState] = useState("idle"); // idle | testing | success | error
  const [pingMessage, setPingMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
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
      setPingMessage("");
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
      host: preset.host || prev.host,
      port: preset.port || prev.port,
      lat: preset.lat || prev.lat,
      lon: preset.lon || prev.lon,
    }));
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsDetectingLocation(false);
        updateField("lat", pos.coords.latitude.toFixed(6));
        updateField("lon", pos.coords.longitude.toFixed(6));
      },
      (err) => {
        setIsDetectingLocation(false);
        alert(`GPS detection error: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.id.trim()) nextErrors.id = "Camera ID is required";
    if (!form.name.trim()) nextErrors.name = "Display name is required";
    if (!form.source.trim()) nextErrors.source = "Stream source (RTSP, HTTP URL, or Index) is required";
    if (!form.zone.trim()) nextErrors.zone = "Zone / Facility is required";
    if (form.lat.trim() && isNaN(Number(form.lat))) {
      nextErrors.lat = "Latitude must be a valid number";
    }
    if (form.lon.trim() && isNaN(Number(form.lon))) {
      nextErrors.lon = "Longitude must be a valid number";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const testConnection = async () => {
    const targetHost = form.host.trim() || (
      form.source.includes("://")
        ? form.source.split("://")[1]?.split("/")[0]?.split(":")[0]
        : ""
    );
    const targetPort = form.port.trim() || (
      form.source.includes("://") && form.source.split("://")[1]?.split("/")[0]?.includes(":")
        ? form.source.split("://")[1]?.split("/")[0]?.split(":")[1]
        : "554"
    );

    if (!targetHost) {
      setPingState("error");
      setPingMessage("Enter camera Host IP to test reachability.");
      return;
    }

    setPingState("testing");
    setPingMessage("Probing TCP socket...");

    try {
      const res = await api.testConnection({
        ip: targetHost,
        port: parseInt(targetPort, 10) || 554,
        timeout: 2.5,
      });

      if (res.reachable) {
        setPingState("success");
        setPingMessage(`Online: reached ${res.ip}:${res.port} in ${res.latency_ms}ms`);
      } else {
        setPingState("error");
        setPingMessage(`Offline: could not reach ${targetHost}:${targetPort}`);
      }
    } catch (e) {
      setPingState("error");
      setPingMessage(`Error: ${e.message}`);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      let resolvedSource = form.source.trim();
      if (resolvedSource.startsWith("http://") || resolvedSource.startsWith("https://")) {
        try {
          const parsedUrl = new URL(resolvedSource);
          if (parsedUrl.port === "8080" && (!parsedUrl.pathname || parsedUrl.pathname === "/")) {
            parsedUrl.pathname = "/video";
            resolvedSource = parsedUrl.toString();
          }
        } catch (_) {}
      }

      const parsedLat = form.lat.trim() !== "" ? parseFloat(form.lat) : null;
      const parsedLon = form.lon.trim() !== "" ? parseFloat(form.lon) : null;

      const payload = {
        id: form.id.trim(),
        cam_id: form.id.trim(),
        name: form.name.trim(),
        source: resolvedSource,
        zone: form.zone.trim(),
        lat: parsedLat,
        lon: parsedLon,
        coordinates: {
          floor: form.floor,
          x: Number(form.x) || 0,
          y: Number(form.y) || 0,
          latitude: parsedLat,
          longitude: parsedLon,
        },
        active: Boolean(form.startStreaming),
        approved_for_public: Boolean(form.publicVisibility),
        is_public: Boolean(form.publicVisibility),
        show_heatmap: Boolean(form.heatmap),
        show_clusters: Boolean(form.convexHulls),
        stride: 1,
      };

      await onRegister(payload);
      onClose();
    } catch (err) {
      alert(`Registration failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkboxItems = [
    {
      key: "startStreaming",
      label: "Start streaming immediately",
      description: "Begin video capture and AI inference when registered",
    },
    {
      key: "publicVisibility",
      label: "Public station visibility",
      description: "Allow this camera feed to be synced to cloud dashboard",
    },
    {
      key: "heatmap",
      label: "Ground density heatmap",
      description: "Enable continuous 2D thermal floor density glow",
    },
    {
      key: "convexHulls",
      label: "Spatial cluster convex hulls",
      description: "Enable density-aware cluster boundaries & gatherings",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="camera-modal-enter flex max-h-[92vh] w-full max-w-[650px] flex-col overflow-hidden rounded-2xl border border-[#353b43] bg-[#1a2027] shadow-[0_25px_100px_rgba(0,0,0,0.7)]">
        {/* MODAL HEADER */}
        <div className="flex items-start justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#253c3d] text-[#a8d3c9]">
              <Camera size={18} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-slate-100">
                Register New CCTV Camera
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Add an optical surveillance node to the Edge Brain matrix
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
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {/* PRESETS */}
            <section>
              <label className="mb-2 block text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
                Quick hardware presets
              </label>

              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                      selectedPreset === preset.label
                        ? "border-[#4c8f91] bg-[#223637] text-white shadow-sm"
                        : "border-[#303943] bg-[#141b21] text-slate-400 hover:border-slate-500 hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* IDENTIFIER & NAME */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Camera Identifier *">
                <input
                  className={inputClass}
                  placeholder="e.g. cam-concourse-01"
                  value={form.id}
                  onChange={(e) => updateField("id", e.target.value)}
                />
                {errors.id && <p className="mt-1 text-[10px] text-rose-400">{errors.id}</p>}
              </Field>

              <Field label="Display Name *">
                <input
                  className={inputClass}
                  placeholder="e.g. North Concourse Gate"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                />
                {errors.name && <p className="mt-1 text-[10px] text-rose-400">{errors.name}</p>}
              </Field>
            </section>

            {/* STREAM SOURCE */}
            <section>
              <Field label="Stream Source / URI *">
                <input
                  className={inputClass}
                  placeholder="rtsp://192.168.1.100:554/live, http://... or 0"
                  value={form.source}
                  onChange={(e) => updateField("source", e.target.value)}
                />
                {errors.source && (
                  <p className="mt-1 text-[10px] text-rose-400">{errors.source}</p>
                )}
                <p className="mt-1 text-[10px] text-slate-500">
                  Accepts RTSP URLs, HTTP/MJPEG streams, device index (e.g. 0), or local video files.
                </p>
              </Field>
            </section>

            {/* ZONE & FLOOR */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Station Zone / Facility *">
                <input
                  className={inputClass}
                  placeholder="e.g. Station Concourse • Gate South"
                  value={form.zone}
                  onChange={(e) => updateField("zone", e.target.value)}
                />
                {errors.zone && <p className="mt-1 text-[10px] text-rose-400">{errors.zone}</p>}
              </Field>

              <Field label="Floor Level">
                <select
                  className={inputClass}
                  value={form.floor}
                  onChange={(e) => updateField("floor", e.target.value)}
                >
                  <option value="Level 1 - Concourse">Level 1 - Concourse</option>
                  <option value="Level 2 - Platform">Level 2 - Platform</option>
                  <option value="Mezzanine - Ticketing">Mezzanine - Ticketing</option>
                  <option value="Underground - Subway Link">Underground - Subway Link</option>
                </select>
              </Field>
            </section>

            {/* GEOGRAPHIC COORDINATES (GPS LOCATION) */}
            <section className="space-y-2.5 rounded-xl border border-white/[0.06] bg-[#151b21] p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-cyan-400" />
                    <span className="text-[10px] font-medium uppercase tracking-[0.09em] text-slate-300">
                      Geographic Location (GPS Coordinates)
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Used for nearest-camera routing and Geo Server station mapping
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={isDetectingLocation}
                  className="flex h-7 items-center gap-1.5 rounded-lg border border-[#3b454e] bg-[#222a31] px-2.5 text-[11px] text-cyan-300 transition hover:bg-[#2d3740] disabled:opacity-60 cursor-pointer"
                  title="Detect coordinates using browser geolocation"
                >
                  {isDetectingLocation ? (
                    <LoaderCircle size={12} className="animate-spin text-cyan-400" />
                  ) : (
                    <MapPin size={12} className="text-cyan-400" />
                  )}
                  <span>{isDetectingLocation ? "Locating..." : "Auto-Detect GPS"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-0.5">
                <Field label="Latitude (Decimal Degrees)">
                  <input
                    className={inputClass}
                    placeholder="e.g. 22.5675"
                    value={form.lat}
                    onChange={(e) => updateField("lat", e.target.value)}
                  />
                  {errors.lat && <p className="mt-1 text-[10px] text-rose-400">{errors.lat}</p>}
                </Field>

                <Field label="Longitude (Decimal Degrees)">
                  <input
                    className={inputClass}
                    placeholder="e.g. 88.3705"
                    value={form.lon}
                    onChange={(e) => updateField("lon", e.target.value)}
                  />
                  {errors.lon && <p className="mt-1 text-[10px] text-rose-400">{errors.lon}</p>}
                </Field>
              </div>
            </section>

            {/* SETTINGS CHECKBOXES */}
            <section className="space-y-1 rounded-xl border border-white/[0.06] bg-[#151b21] p-3">
              {checkboxItems.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 transition hover:bg-white/[0.025]"
                >
                  <input
                    type="checkbox"
                    checked={form[item.key]}
                    onChange={(e) => updateField(item.key, e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[#6bb8a5]"
                  />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-medium text-slate-200">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-400">
                      {item.description}
                    </span>
                  </span>
                </label>
              ))}
            </section>

            {/* TCP SOCKET TEST CONNECTION */}
            <section className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_100px_auto]">
              <Field label="IP Host / Address">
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
              </Field>

              <div className="flex items-end">
                <button
                  type="button"
                  disabled={pingState === "testing"}
                  onClick={testConnection}
                  className="flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3b454e] bg-[#242c34] px-3.5 text-xs text-slate-300 transition hover:bg-[#303a43] disabled:opacity-60 cursor-pointer"
                >
                  {pingState === "testing" ? (
                    <LoaderCircle size={13} className="animate-spin text-cyan-400" />
                  ) : (
                    <Wifi size={13} />
                  )}
                  {pingState === "testing"
                    ? "Testing..."
                    : pingState === "success"
                    ? "Test again"
                    : "Test connection"}
                </button>
              </div>
            </section>

            {/* PING RESULT */}
            {pingMessage && (
              <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                pingState === "success"
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                  : pingState === "error"
                  ? "border-rose-500/20 bg-rose-500/10 text-rose-300"
                  : "border-slate-500/20 bg-slate-500/10 text-slate-300"
              }`}>
                {pingState === "success" ? (
                  <Check size={14} className="text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle size={14} className="text-rose-400 shrink-0" />
                )}
                <span>{pingMessage}</span>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#181e24] px-5 py-4 sm:px-6">
            <p className="hidden text-[10px] text-slate-500 sm:block">
              Camera pipeline will initialize immediately upon registration
            </p>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-white/[0.08] px-4 text-xs text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-9 items-center gap-2 rounded-lg bg-[#4b8581] px-4 text-xs font-medium text-white transition hover:bg-[#5a9791] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Plus size={14} />
                )}
                {isSubmitting ? "Registering..." : "Register Camera"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
