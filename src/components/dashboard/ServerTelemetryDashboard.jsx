import { useState, useEffect, useRef } from "react";
import {
  Server,
  Radio,
  Activity,
  Wifi,
  Cpu,
  Layers,
  Users,
  Boxes,
  MapPin,
  Check,
  Copy,
  AlertTriangle,
  RefreshCw,
  Clock,
  ArrowLeft,
  Code,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { api } from "../../services/api";

function formatUptime(seconds) {
  if (!seconds || seconds <= 0) return "0s";
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(" ");
}

export default function ServerTelemetryDashboard({ onBackToGrid }) {
  const [diag, setDiag] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [liveAutoSync, setLiveAutoSync] = useState(true);
  const [selectedPayloadTab, setSelectedPayloadTab] = useState("telemetry_batch");
  const [copied, setCopied] = useState(false);
  const isFetchingRef = useRef(false);

  const fetchDiagnostics = async (showIndicator = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (showIndicator) setRefreshing(true);

    try {
      const data = await api.getDiagnostics();
      setDiag(data);
    } catch (err) {
      console.warn("[Diagnostics Fetch Error]:", err);
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      if (showIndicator) {
        setTimeout(() => setRefreshing(false), 400);
      }
    }
  };

  useEffect(() => {
    fetchDiagnostics(true);
    if (!liveAutoSync) return;

    const interval = setInterval(() => {
      fetchDiagnostics(false);
    }, 1500);

    return () => clearInterval(interval);
  }, [liveAutoSync]);

  const handleCopyPayload = () => {
    const payload =
      selectedPayloadTab === "telemetry_batch"
        ? diag?.cloud_sync?.live_outbound_batch
        : diag?.cloud_sync?.live_node_registration;

    if (!payload) return;
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const server = diag?.server || {};
  const cloud = diag?.cloud_sync || {};
  const overview = diag?.overview || {};
  const cameras = diag?.cameras || [];

  const isWsConnected = Boolean(cloud.connected);
  const wsStatus = cloud.status || "Disconnected";
  const activeStreams = cloud.active_cloud_streams || [];

  const activePayload =
    selectedPayloadTab === "telemetry_batch"
      ? cloud.live_outbound_batch
      : cloud.live_node_registration;

  const payloadJson = activePayload ? JSON.stringify(activePayload, null, 2) : "{}";
  const payloadBytes = new Blob([payloadJson]).size;

  return (
    <div className="space-y-6 pb-12">
      {/* TOP HEADER & CONTROLS */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#29343d] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToGrid}
              className="flex items-center gap-1.5 rounded-lg border border-[#303c46] bg-[#1a2128] px-2.5 py-1 text-xs text-slate-300 transition hover:bg-[#25303a] hover:text-white cursor-pointer"
            >
              <ArrowLeft size={13} />
              <span>Camera Grid</span>
            </button>

            <span className="h-4 w-[1px] bg-white/[0.1]" />

            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${isWsConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
              <h1 className="text-base font-semibold tracking-wide text-slate-100">
                Server State & Cloud Telemetry Inspector
              </h1>
            </div>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Real-time on-premise edge brain diagnostics, camera feature vectors, and outbound Geo Server WebSocket payloads
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* LIVE AUTO-SYNC TOGGLE */}
          <button
            type="button"
            onClick={() => setLiveAutoSync(!liveAutoSync)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition cursor-pointer ${
              liveAutoSync
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                : "border-slate-600/40 bg-slate-800/40 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity size={13} className={liveAutoSync ? "animate-pulse" : ""} />
            <span>Live Sync: {liveAutoSync ? "1.5s ACTIVE" : "PAUSED"}</span>
          </button>

          {/* MANUAL SYNC BUTTON */}
          <button
            type="button"
            onClick={() => fetchDiagnostics(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 rounded-lg border border-[#313e48] bg-[#1a222a] px-3 py-1.5 text-xs text-slate-300 transition hover:bg-[#25303a] hover:text-white disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin text-cyan-400" : ""} />
            <span>Sync Telemetry</span>
          </button>
        </div>
      </section>

      {/* FOUR PRIMARY STATE SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* CARD 1: EDGE HOST RUNTIME */}
        <div className="rounded-xl border border-[#2b353f] bg-[#181f26] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
              Edge Node Host
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#243338] text-cyan-300">
              <Server size={14} />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-white font-mono">
                {server.node_id || "edge-node-01"}
              </span>
              <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300">
                {server.status || "OPERATIONAL"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 truncate">
              {server.station_name || "Station Hub"}
            </p>
          </div>
          <div className="mt-3.5 space-y-1 border-t border-white/[0.06] pt-2.5 text-[10px] text-slate-400">
            <div className="flex justify-between">
              <span>Uptime:</span>
              <span className="font-mono text-slate-300 flex items-center gap-1">
                <Clock size={10} className="text-cyan-400" />
                {formatUptime(server.uptime_seconds)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Memory (RSS):</span>
              <span className="font-mono text-slate-300">{server.memory_usage_mb ? `${server.memory_usage_mb} MB` : "Normal"}</span>
            </div>
            <div className="flex justify-between truncate">
              <span>Neural Device:</span>
              <span className="font-mono text-cyan-300/90 truncate max-w-[140px]">{server.torch_device || "CPU"}</span>
            </div>
          </div>
        </div>

        {/* CARD 2: GEO SERVER CLOUD BRIDGE */}
        <div className="rounded-xl border border-[#2b353f] bg-[#181f26] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
              Geo Server Cloud Bridge
            </span>
            <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              isWsConnected ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
            }`}>
              <Radio size={14} className={isWsConnected ? "animate-pulse" : ""} />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="flex items-center gap-2">
              <span className={`text-xl font-bold tracking-tight ${isWsConnected ? "text-emerald-300" : "text-amber-300"}`}>
                {wsStatus.toUpperCase()}
              </span>
              <span className={`h-2 w-2 rounded-full ${isWsConnected ? "bg-emerald-400" : "bg-amber-400"}`} />
            </div>
            <p className="mt-1 text-[11px] text-slate-400 font-mono truncate" title={cloud.geo_server_ws_url}>
              {cloud.geo_server_ws_url || "ws://localhost:8001/ws/edge"}
            </p>
          </div>
          <div className="mt-3.5 space-y-1 border-t border-white/[0.06] pt-2.5 text-[10px] text-slate-400">
            <div className="flex justify-between">
              <span>Push Interval:</span>
              <span className="font-mono text-slate-300">{cloud.telemetry_interval_sec || 0.45}s loop</span>
            </div>
            <div className="flex justify-between">
              <span>Active Relays:</span>
              <span className="font-mono text-cyan-300 font-medium">
                {activeStreams.length} {activeStreams.length === 1 ? "stream" : "streams"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Reconnects:</span>
              <span className="font-mono text-slate-300">{cloud.reconnect_attempt ?? 0}</span>
            </div>
          </div>
        </div>

        {/* CARD 3: OPTICAL SENSORS INGESTION */}
        <div className="rounded-xl border border-[#2b353f] bg-[#181f26] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
              Optical Ingestion Feeds
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2e2a38] text-violet-300">
              <Layers size={14} />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-white font-mono">
                {overview.online_cameras ?? 0} / {overview.total_cameras ?? cameras.length}
              </span>
              <span className="text-xs text-slate-400">Live / Total</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {overview.standby_cameras ?? 0} Standby · {overview.approved_public_cameras ?? 0} Public Feeds
            </p>
          </div>
          <div className="mt-3.5 space-y-1 border-t border-white/[0.06] pt-2.5 text-[10px] text-slate-400">
            <div className="flex justify-between">
              <span>Stride (Frame Skip):</span>
              <span className="font-mono text-slate-300">1 : {server.inference_stride || 1}</span>
            </div>
            <div className="flex justify-between">
              <span>YOLO Confidence:</span>
              <span className="font-mono text-slate-300">{((server.detector_conf || 0.25) * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between">
              <span>OpenCV Core:</span>
              <span className="font-mono text-slate-300">{server.opencv_version || "4.x"}</span>
            </div>
          </div>
        </div>

        {/* CARD 4: STATION CROWD & CHOKEPOINTS */}
        <div className="rounded-xl border border-[#2b353f] bg-[#181f26] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400">
              Facility Crowd Intelligence
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3a2c28] text-amber-300">
              <Users size={14} />
            </div>
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-white font-mono">
                {(overview.total_people_detected ?? 0).toLocaleString()}
              </span>
              <span className="text-xs text-slate-400">pedestrians</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 truncate">
              Peak: {overview.highest_density_zone || "Normal Flow"}
            </p>
          </div>
          <div className="mt-3.5 space-y-1 border-t border-white/[0.06] pt-2.5 text-[10px] text-slate-400">
            <div className="flex justify-between">
              <span>Active Surge Warnings:</span>
              <span className={`font-mono font-medium ${
                (overview.active_surge_alerts_count || 0) > 0 ? "text-rose-400" : "text-emerald-400"
              }`}>
                {overview.active_surge_alerts_count || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Dense Clusters (≥6):</span>
              <span className="font-mono text-slate-300">{overview.total_dense_clusters || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Gatherings (3-5):</span>
              <span className="font-mono text-slate-300">{overview.total_gatherings || 0}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: LIVE GEO SERVER OUTBOUND PAYLOAD INSPECTOR */}
      <section className="rounded-xl border border-[#2b353f] bg-[#181f26] overflow-hidden shadow-lg">
        {/* HEADER */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#29343d] bg-[#141a21] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#223637] text-cyan-300">
              <Code size={14} />
            </div>
            <div>
              <h2 className="text-xs font-semibold text-slate-100 flex items-center gap-2">
                Live Outbound Geo Server Payload Inspector
                <span className="rounded bg-cyan-500/15 border border-cyan-500/30 px-1.5 py-0.5 text-[9px] font-mono font-medium text-cyan-300">
                  REAL-TIME DISPATCH
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">
                Exact WebSocket packets shared continuously to Geo Server cloud hub
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* PAYLOAD TYPE TABS */}
            <div className="flex rounded-lg border border-[#313e48] bg-[#11171d] p-0.5">
              <button
                type="button"
                onClick={() => setSelectedPayloadTab("telemetry_batch")}
                className={`rounded-md px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                  selectedPayloadTab === "telemetry_batch"
                    ? "bg-[#25393b] text-cyan-200 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                telemetry_batch (Every 0.45s)
              </button>

              <button
                type="button"
                onClick={() => setSelectedPayloadTab("register_node")}
                className={`rounded-md px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                  selectedPayloadTab === "register_node"
                    ? "bg-[#25393b] text-cyan-200 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                register_node (Metadata)
              </button>
            </div>

            {/* COPY BUTTON */}
            <button
              type="button"
              onClick={handleCopyPayload}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-[#34424e] bg-[#202932] px-3 text-xs text-slate-300 transition hover:bg-[#2c3844] hover:text-white cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* PAYLOAD CODE VIEWER & DATA DICTIONARY GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] divide-y lg:divide-y-0 lg:divide-x divide-[#29343d]">
          {/* LEFT: JSON CODE BLOCK */}
          <div className="relative bg-[#0e1318] p-4 font-mono text-[11px]">
            <div className="mb-2 flex items-center justify-between text-[10px] text-slate-500 border-b border-white/[0.05] pb-2">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Outbound WebSocket Socket Stream</span>
              </div>
              <span>{payloadBytes} bytes · {activePayload?.timestamp || "live"}</span>
            </div>

            <pre className="max-h-[380px] overflow-auto text-emerald-300/90 leading-relaxed scrollbar-thin">
              <code>{payloadJson}</code>
            </pre>
          </div>

          {/* RIGHT: DATA DICTIONARY & FIELD SPECIFICATIONS */}
          <div className="p-4 bg-[#141b21] flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-cyan-400" />
                Payload Field Specifications
              </h3>
              <p className="text-[10px] text-slate-400 mb-3">
                Details captured and shared securely without transmitting raw full-resolution video:
              </p>

              <div className="space-y-2 text-[11px] max-h-[310px] overflow-y-auto pr-1">
                <div className="rounded-lg border border-white/[0.05] bg-[#1a232b] p-2.5">
                  <div className="font-mono text-cyan-300 font-semibold text-[10px]">cam_id & name</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Unique hardware node ID & zone designation for station radar rendering.
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.05] bg-[#1a232b] p-2.5">
                  <div className="font-mono text-cyan-300 font-semibold text-[10px]">lat & lon (GPS Coordinates)</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Physical geographical coordinates used by Cloud Geo Server for nearest-camera routing and map markers.
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.05] bg-[#1a232b] p-2.5">
                  <div className="font-mono text-cyan-300 font-semibold text-[10px]">person_count & people_per_megapixel</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Instant neural vision bounding headcount and camera-resolution-normalized spatial density index.
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.05] bg-[#1a232b] p-2.5">
                  <div className="font-mono text-cyan-300 font-semibold text-[10px]">is_crowd & crowd_probability</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    21-feature Conflux Random Forest surge classification score (0.00 to 1.00) determining bottleneck risk.
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.05] bg-[#1a232b] p-2.5">
                  <div className="font-mono text-cyan-300 font-semibold text-[10px]">dense_clusters_count & gatherings_count</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Convex geometric hulls isolating chokepoint clusters (≥6 people) and social gatherings (3-5 people).
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.05] bg-[#1a232b] p-2.5">
                  <div className="font-mono text-cyan-300 font-semibold text-[10px]">is_public & is_streaming_to_cloud</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Control room visibility approval flag and real-time reverse WebSocket 480p media pusher activity.
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-cyan-500/20 bg-cyan-950/20 px-3 py-2 text-[10px] text-cyan-300 flex items-center gap-2">
              <Activity size={13} className="shrink-0" />
              <span>Zero inbound station ports required. Telemetry pushes outward securely.</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ALL CAPTURED CAMERAS DEEP-DIVE MATRIX */}
      <section className="rounded-xl border border-[#2b353f] bg-[#181f26] overflow-hidden shadow-lg">
        <div className="border-b border-[#29343d] bg-[#141a21] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold text-slate-100 flex items-center gap-2">
              Captured Camera Telemetry Matrix
              <span className="rounded bg-[#253b3f] px-2 py-0.5 text-[9px] font-mono text-cyan-300">
                {cameras.length} NODES
              </span>
            </h2>
            <p className="text-[10px] text-slate-400">
              Live hardware ingest parameters, neural frame rates, and spatial crowd telemetry per optical node
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] text-slate-300">
            <thead className="bg-[#12171d] text-[10px] font-medium uppercase tracking-wider text-slate-400 border-b border-[#26313a]">
              <tr>
                <th className="px-4 py-3">Camera Node</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Ingest Source</th>
                <th className="px-3 py-3">Resolution & FPS</th>
                <th className="px-3 py-3">Headcount</th>
                <th className="px-3 py-3">Crowd Risk</th>
                <th className="px-3 py-3">Density & Clusters</th>
                <th className="px-3 py-3">GPS Coordinates</th>
                <th className="px-3 py-3">Cloud Relay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242e37]">
              {cameras.map((c) => {
                const isOnline = c.active && (c.camera_connected || c.status === "ONLINE");
                const isStandby = !c.active || c.status === "STANDBY";
                const isOffline = !isStandby && !isOnline;

                return (
                  <tr key={c.cam_id || c.id} className="hover:bg-white/[0.02] transition">
                    {/* CAMERA NODE */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-100">{c.name || c.id}</div>
                      <div className="text-[9px] text-slate-400">
                        {c.cam_id || c.id} · {c.zone || "Station Concourse"}
                      </div>
                    </td>

                    {/* STATUS */}
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-medium ${
                        isStandby
                          ? "border-[#403728] bg-[#292218] text-amber-300"
                          : isOnline
                          ? "border-[#304139] bg-[#1c2923] text-emerald-300"
                          : "border-[#402a2a] bg-[#291a1a] text-rose-300"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          isStandby ? "bg-amber-400" : isOnline ? "bg-emerald-400" : "bg-rose-400"
                        }`} />
                        {isStandby ? "STANDBY" : isOnline ? "ONLINE" : "OFFLINE"}
                      </span>
                    </td>

                    {/* INGEST SOURCE */}
                    <td className="px-3 py-3 font-mono text-[10px] text-slate-400 truncate max-w-[150px]" title={c.raw_source || c.source}>
                      {c.source || "Index 0"}
                    </td>

                    {/* RESOLUTION & FPS */}
                    <td className="px-3 py-3 font-mono text-[10px]">
                      <div>{c.resolution || "1280×720"}</div>
                      <div className="text-cyan-400/90 text-[9px]">
                        {(c.fps || 0).toFixed(1)} FPS
                      </div>
                    </td>

                    {/* HEADCOUNT */}
                    <td className="px-3 py-3 font-mono">
                      <span className="text-xs font-bold text-white">
                        {c.people_count ?? c.person_count ?? 0}
                      </span>
                      <span className="text-[9px] text-slate-400 ml-1">people</span>
                    </td>

                    {/* CROWD RISK */}
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-block h-2 w-2 rounded-full ${
                          (c.crowd_probability || 0) >= 0.65
                            ? "bg-rose-400 animate-pulse"
                            : (c.crowd_probability || 0) >= 0.40
                            ? "bg-amber-400"
                            : "bg-emerald-400"
                        }`} />
                        <span className="font-mono text-[10px]">
                          {((c.crowd_probability || 0) * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="text-[9px] text-slate-500">
                        {(c.crowd_probability || 0) >= 0.65 ? "SURGE RISK" : "Normal"}
                      </div>
                    </td>

                    {/* DENSITY & CLUSTERS */}
                    <td className="px-3 py-3 text-[10px] font-mono">
                      <div>{(c.density_per_megapixel ?? c.people_per_megapixel ?? 0).toFixed(2)}/MP</div>
                      <div className="text-slate-400 text-[9px]">
                        {c.dense_clusters_count || 0} hulls · {c.gatherings_count || 0} gath.
                      </div>
                    </td>

                    {/* GPS COORDINATES */}
                    <td className="px-3 py-3 font-mono text-[10px]">
                      {c.lat != null && c.lon != null ? (
                        <a
                          href={`https://www.google.com/maps?q=${c.lat},${c.lon}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-[#202832] px-1.5 py-0.5 text-cyan-300 hover:bg-[#2b3744] hover:text-cyan-200 transition"
                          title="Open on Google Maps"
                        >
                          <MapPin size={9} />
                          <span>{Number(c.lat).toFixed(4)}, {Number(c.lon).toFixed(4)}</span>
                          <ExternalLink size={8} className="opacity-60" />
                        </a>
                      ) : (
                        <span className="text-slate-500 text-[9px]">Not configured</span>
                      )}
                    </td>

                    {/* CLOUD RELAY */}
                    <td className="px-3 py-3">
                      {c.is_streaming_to_cloud ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-mono text-emerald-300">
                          <Radio size={9} className="animate-pulse" />
                          <span>STREAMING</span>
                        </span>
                      ) : c.approved_for_public || c.is_public ? (
                        <span className="inline-flex items-center gap-1 text-[9px] text-slate-400">
                          <Check size={10} className="text-cyan-400" />
                          <span>Public OK</span>
                        </span>
                      ) : (
                        <span className="text-[9px] text-slate-500 font-mono">Private</span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {cameras.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No camera nodes currently registered on this edge node.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 4: ACTIVE SURGE CHOKEPOINTS & BOTTLENECKS */}
      <section className="rounded-xl border border-[#2b353f] bg-[#181f26] p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-400" />
            <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wide">
              Facility Crowd Surge & Bottleneck Alerts
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            {overview.active_surge_alerts_count || 0} ACTIVE CHOKEPOINTS
          </span>
        </div>

        {Array.isArray(overview.surge_alerts) && overview.surge_alerts.length > 0 ? (
          <div className="space-y-2">
            {overview.surge_alerts.map((alert, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs text-rose-300"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">
                    {alert.level || "HIGH"}
                  </span>
                  <span>{alert.message || `Surge alert at ${alert.zone}`}</span>
                </div>
                <div className="font-mono text-[10px] text-rose-400">
                  {alert.people_count} people · {(alert.density_per_megapixel || 0).toFixed(1)}/MP
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/10 px-3.5 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
            <Check size={14} className="text-emerald-400 shrink-0" />
            <span>Normal Station Traffic Flow — No localized pedestrian bottlenecks or crowd surges detected.</span>
          </div>
        )}
      </section>
    </div>
  );
}
