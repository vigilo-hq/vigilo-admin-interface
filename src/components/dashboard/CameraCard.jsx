import { useState } from "react";
import {
  Camera,
  Expand,
  Users,
  Power,
  Flame,
  Boxes,
  Radio,
  Trash2,
  RefreshCw,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import { api } from "../../services/api";

export default function CameraCard({
  camera,
  onTogglePower,
  onTogglePublic,
  onToggleOptions,
  onDelete,
}) {
  const [streamKey, setStreamKey] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [isTogglingPower, setIsTogglingPower] = useState(false);

  const camId = camera.cam_id || camera.id;
  const isSuspended = !camera.active || camera.status === "STANDBY" || camera.is_suspended;
  const isOnline = !isSuspended && (camera.camera_connected || camera.status === "ONLINE");
  const isOffline = !isSuspended && !isOnline && (camera.status === "OFFLINE" || hasError);
  const statusLabel = isSuspended ? "STANDBY" : isOnline ? "ONLINE" : isOffline ? "OFFLINE" : "CONNECTING";
  const peopleCount = camera.people_count ?? camera.people ?? 0;
  const fps = typeof camera.fps === "number" ? camera.fps.toFixed(1) : "0.0";
  const isCrowd = Boolean(camera.is_crowd || (camera.crowd_probability || 0) > 0.65);
  const heatmapOn = camera.heatmap_enabled ?? camera.heatmap ?? camera.show_heatmap ?? true;
  const clustersOn = camera.clusters_enabled ?? camera.convexHulls ?? camera.show_clusters ?? true;
  const publicOn = camera.approved_for_public ?? camera.is_public ?? camera.publicVisibility ?? false;

  const handleRefreshStream = (e) => {
    e?.stopPropagation();
    setHasError(false);
    setStreamKey((k) => k + 1);
  };

  const handlePowerClick = async (e) => {
    e?.stopPropagation();
    if (isTogglingPower) return;
    setIsTogglingPower(true);
    try {
      if (onTogglePower) {
        await onTogglePower(camId);
      }
      setHasError(false);
      setStreamKey((k) => k + 1);
    } finally {
      setIsTogglingPower(false);
    }
  };

  const handlePublicClick = (e) => {
    e?.stopPropagation();
    onTogglePublic?.(camId, !publicOn);
  };

  const handleHeatmapClick = (e) => {
    e?.stopPropagation();
    onToggleOptions?.(camId, { heatmap: !heatmapOn });
  };

  const handleClustersClick = (e) => {
    e?.stopPropagation();
    onToggleOptions?.(camId, { clusters: !clustersOn });
  };

  const handleDeleteClick = (e) => {
    e?.stopPropagation();
    if (window.confirm(`Are you sure you want to deregister camera "${camera.name || camId}"?`)) {
      onDelete?.(camId);
    }
  };

  const streamSrc = api.getStreamUrl(camId, streamKey);

  return (
    <article className="camera-card group overflow-hidden rounded-xl border border-[#29333b] bg-[#181f25] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-[#42514f]">
      {/* CARD HEADER */}
      <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            isSuspended ? "bg-[#25282e] text-slate-500" : "bg-[#263330] text-[#a4c8bc]"
          }`}>
            <Camera size={15} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[13px] font-semibold text-slate-100">
              {camera.name || camId}
            </h3>
            <p className="mt-0.5 truncate text-[10px] text-slate-400">
              {camId} · {camera.zone || camera.location || "Station CCTV"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Status Badge */}
          <div className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
            isSuspended
              ? "border-[#403728] bg-[#292218] text-amber-300"
              : isOnline
              ? "border-[#304139] bg-[#1c2923] text-[#a5c4b0]"
              : isOffline
              ? "border-[#402a2a] bg-[#291a1a] text-rose-300"
              : "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${
              isSuspended
                ? "bg-amber-400"
                : isOnline
                ? "bg-emerald-400"
                : isOffline
                ? "bg-rose-400"
                : "bg-cyan-400 animate-pulse"
            }`} />
            <span className="text-[9px] font-medium tracking-wider">
              {statusLabel}
            </span>
          </div>

          {/* Delete Camera button */}
          <button
            type="button"
            onClick={handleDeleteClick}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-slate-500 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400"
            title="Deregister camera"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* LIVE MJPEG STREAM PREVIEW */}
      <div className="camera-preview relative mx-3 overflow-hidden rounded-lg border border-[#303940] bg-black">
        <div className="relative aspect-video overflow-hidden bg-[#101418] flex items-center justify-center">
          {/* Live MJPEG Feed */}
          {!isSuspended && !hasError && (
            <img
              key={streamKey}
              src={streamSrc}
              alt={camera.name}
              className="h-full w-full object-contain transition-opacity duration-300"
              onError={() => setHasError(true)}
              onLoad={() => setHasError(false)}
            />
          )}

          {/* Standby State Overlay */}
          {isSuspended && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-black/75 backdrop-blur-sm z-10">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-2">
                <Power size={18} />
              </div>
              <p className="text-xs font-medium text-slate-200">Camera on Standby</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Sensor paused in 0% compute mode</p>
              <button
                type="button"
                onClick={handlePowerClick}
                disabled={isTogglingPower}
                className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-3 py-1.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-600/30 cursor-pointer"
              >
                <Power size={12} />
                {isTogglingPower ? "Resuming..." : "Turn On Camera"}
              </button>
            </div>
          )}

          {/* Error / Connecting State Overlay (when active but video not received yet) */}
          {!isSuspended && hasError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-black/80 z-10">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400 mb-2" />
              <p className="text-xs font-medium text-slate-300">Connecting to Stream...</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Waiting for live video feed from sensor</p>
              <button
                type="button"
                onClick={handleRefreshStream}
                className="mt-3 flex items-center gap-1 rounded bg-[#26353d] px-2.5 py-1 text-[10px] text-slate-300 hover:bg-[#324550]"
              >
                <RefreshCw size={11} /> Retry Stream
              </button>
            </div>
          )}

          {/* Live Overlay: Top-Left Badge */}
          <div className="absolute left-2.5 top-2.5 z-20 flex items-center gap-1.5 select-none pointer-events-none">
            <div className="flex items-center gap-1.5 rounded bg-black/60 border border-white/10 px-2 py-0.5 backdrop-blur-md">
              <span className={`h-1.5 w-1.5 rounded-full ${isSuspended ? "bg-amber-400" : "bg-emerald-400 animate-pulse"}`} />
              <span className="text-[9px] font-medium text-slate-200">
                {isSuspended ? "PAUSED" : "LIVE"}
              </span>
              {!isSuspended && (
                <>
                  <span className="text-white/20">•</span>
                  <span className="font-mono text-[9px] text-slate-300">{fps} FPS</span>
                </>
              )}
            </div>
          </div>

          {/* Live Overlay: Top-Right Expand & Reload */}
          <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1">
            <button
              type="button"
              onClick={handleRefreshStream}
              className="flex h-6 w-6 items-center justify-center rounded bg-black/60 border border-white/10 text-slate-300 opacity-80 backdrop-blur transition hover:opacity-100 hover:bg-black/90"
              title="Refresh stream"
            >
              <RefreshCw size={11} />
            </button>
            <button
              type="button"
              className="flex h-6 w-6 items-center justify-center rounded bg-black/60 border border-white/10 text-slate-300 opacity-80 backdrop-blur transition hover:opacity-100 hover:bg-black/90"
              title="Expand camera (Fullscreen)"
              onClick={(e) => {
                const container = e.currentTarget.closest(".camera-preview");
                if (container?.requestFullscreen) container.requestFullscreen();
              }}
            >
              <Expand size={11} />
            </button>
          </div>

          {/* Live Overlay: Bottom-Left Headcount */}
          <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-2 select-none pointer-events-none">
            <div className="flex items-center gap-1.5 rounded bg-black/60 border border-white/10 px-2 py-0.5 backdrop-blur-md">
              <Users size={11} className="text-cyan-400" />
              <span className="text-[10px] font-medium text-slate-200">
                {peopleCount} <span className="text-[9px] text-slate-400">pedestrians</span>
              </span>
            </div>
          </div>

          {/* Live Overlay: Bottom-Right Surge Warning */}
          {isCrowd && !isSuspended && (
            <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 rounded bg-rose-950/80 border border-rose-500/40 px-2 py-0.5 backdrop-blur-md text-rose-300 text-[9px] font-semibold animate-pulse select-none pointer-events-none">
              <AlertTriangle size={11} className="text-rose-400" />
              <span>CROWD SURGE</span>
            </div>
          )}
        </div>
      </div>

      {/* QUICK IN-CARD CONTROLS TOOLBAR */}
      <div className="mx-3 my-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2 text-[10px]">
        {/* Power Toggle */}
        <button
          type="button"
          onClick={handlePowerClick}
          disabled={isTogglingPower}
          className={`flex items-center gap-1 rounded px-2 py-1 transition cursor-pointer ${
            isSuspended
              ? "bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20"
              : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20"
          }`}
          title="Toggle camera active / standby"
        >
          <Power size={11} />
          <span>{isSuspended ? "Resume" : "Standby"}</span>
        </button>

        {/* Heatmap Toggle */}
        <button
          type="button"
          onClick={handleHeatmapClick}
          className={`flex items-center gap-1 rounded px-2 py-1 transition cursor-pointer border ${
            heatmapOn
              ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-200"
              : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
          }`}
          title="Toggle ground thermal density heatmap"
        >
          <Flame size={11} />
          <span>Heat: {heatmapOn ? "ON" : "OFF"}</span>
        </button>

        {/* Spatial Clusters Toggle */}
        <button
          type="button"
          onClick={handleClustersClick}
          className={`flex items-center gap-1 rounded px-2 py-1 transition cursor-pointer border ${
            clustersOn
              ? "bg-violet-500/15 border-violet-500/30 text-violet-200"
              : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
          }`}
          title="Toggle density cluster polygons & gatherings"
        >
          <Boxes size={11} />
          <span>Hulls: {clustersOn ? "ON" : "OFF"}</span>
        </button>

        {/* Public Station Broadcast Approval */}
        <button
          type="button"
          onClick={handlePublicClick}
          className={`flex items-center gap-1 rounded px-2 py-1 transition cursor-pointer border ${
            publicOn
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-200"
              : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
          }`}
          title="Approval for public station radar broadcast"
        >
          <Radio size={11} />
          <span>Public: {publicOn ? "YES" : "NO"}</span>
        </button>
      </div>

      {/* CARD FOOTER */}
      <div className="flex items-center justify-between px-3.5 pb-3 text-[10px] text-slate-400">
        <div className="flex items-center gap-2 truncate max-w-[270px]">
          <span className="truncate">
            {camera.coordinates?.floor || camera.floor || "Station Concourse"}
          </span>
          {camera.lat != null && camera.lon != null && (
            <a
              href={`https://www.google.com/maps?q=${camera.lat},${camera.lon}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded bg-[#202730] px-1.5 py-0.5 font-mono text-[9px] text-cyan-300 transition hover:bg-[#2a3440] hover:text-cyan-200"
              title="Open Coordinates on Map"
            >
              <MapPin size={9} className="text-cyan-400 shrink-0" />
              <span>{Number(camera.lat).toFixed(4)}, {Number(camera.lon).toFixed(4)}</span>
            </a>
          )}
        </div>
        <span className="font-mono text-slate-400">
          {camera.resolution || "1280×720"}
        </span>
      </div>
    </article>
  );
}
