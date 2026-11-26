
import { Camera, Expand, Users, Video } from "lucide-react";

export default function CameraCard({ camera }) {
  return (
    <article className="camera-card group overflow-hidden rounded-xl border border-[#29333b] bg-[#181f25] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#42514f]">
    {/* CARD HEADER */}
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#263330] text-[#a4c8bc]">
            <Camera size={15} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[12px] font-medium text-slate-200">
              {camera.name}
            </h3>
            <p className="mt-1 truncate text-[10px] text-slate-500">
              {camera.id} · {camera.location}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#304139] bg-[#1c2923] px-2.5 py-1">
          <span className={`h-1.5 w-1.5 rounded-full ${
            camera.status === "Online" ? "bg-emerald-400" :
            camera.status === "Connecting" ? "bg-amber-400 animate-pulse" :
            "bg-slate-500"
          }`} />
          <span className="text-[9px] text-[#a5c4b0]">{camera.status}</span>
        </div>
      </div>

      {/* PREVIEW */}
      <div className="camera-preview relative mx-3 overflow-hidden rounded-lg border border-[#303940]">
        <div className="relative aspect-video overflow-hidden bg-[#202a2d]">
          <div className="absolute inset-0 bg-gradient-to-br from-[#334443] via-[#242e31] to-[#141c21]" />

          <div className="camera-grid absolute inset-0 opacity-[0.07]" />

          {/* Decorative ambient light */}
          <div className="absolute -left-16 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full bg-[#71978d]/10 blur-3xl transition duration-700 group-hover:scale-125" />

          {/* Scan effect */}
          <div className="camera-scan absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8bc6b6]/50 to-transparent opacity-0" />

          {/* Live badge */}
          <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded bg-[#11191c]/80 px-2 py-1 backdrop-blur-sm">
            <span className={`h-1.5 w-1.5 rounded-full ${
              camera.status === "Online" ? "bg-emerald-400" : "bg-amber-400"
            }`} />
            <span className="text-[9px] text-slate-300">
              {camera.status === "Online" ? "LIVE" : camera.status.toUpperCase()}
            </span>
          </div>

          {/* Expand button */}
          <button
            className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-md bg-[#11191c]/70 text-slate-400 opacity-0 backdrop-blur transition hover:bg-[#11191c] hover:text-white group-hover:opacity-100"
            title="Expand camera"
            onClick={(event) => {
              const container = event.currentTarget.closest(".camera-preview");
              if (container?.requestFullscreen) container.requestFullscreen();
            }}
          >
            <Expand size={13} />
          </button>

          {/* Preview placeholder */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025] text-slate-500 transition duration-300 group-hover:scale-105 group-hover:text-slate-300">
              <Video size={20} strokeWidth={1.4} />
            </div>
            <p className="mt-2 text-[9px] tracking-[0.12em] text-slate-500">
              CAMERA PREVIEW
            </p>
            <p className="mt-1 text-[9px] text-slate-600">
              {camera.source
                ? "Stream source configured"
                : "No stream connected"}
            </p>
          </div>

          {/* People overlay */}
          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded bg-[#11191c]/75 px-2 py-1 backdrop-blur">
            <Users size={11} className="text-slate-400" />
            <span className="text-[9px] text-slate-300">
              {camera.people} people
            </span>
          </div>
        </div>
      </div>

      {/* CARD FOOTER */}
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-[10px] text-slate-500">
          {camera.floor || "Station monitoring"}
        </p>
        <p className="text-[10px] text-slate-400">
          {camera.startStreaming ? "Stream enabled" : "Stream disabled"}
        </p>
      </div>
    </article>
  );
}
