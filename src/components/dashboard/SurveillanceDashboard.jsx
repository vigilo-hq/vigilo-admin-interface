import { useState, useEffect, useCallback, useRef } from "react";
import {
  Camera,
  Users,
  AlertTriangle,
  MapPin,
  Radio,
  Server,
  RefreshCw,
} from "lucide-react";

import Navbar from "../layout/Navbar";
import StatCard from "./StatCard";
import CameraCard from "./CameraCard";
import CameraLayoutControls from "./CameraLayoutControls";
import RegisterCameraModal from "../cameras/RegisterCameraModal";
import ServerTelemetryDashboard from "./ServerTelemetryDashboard";
import { api } from "../../services/api";

export default function SurveillanceDashboard() {
  const [cameras, setCameras] = useState([]);
  const [overview, setOverview] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activePage, setActivePage] = useState("surveillance");
  const [cameraLayout, setCameraLayout] = useState("2");
  const [serverOnline, setServerOnline] = useState(true);

  const isPollingRef = useRef(false);

  // Core Data Fetcher
  const fetchData = useCallback(async (showIndicator = false) => {
    if (isPollingRef.current) return;
    isPollingRef.current = true;

    if (showIndicator) setRefreshing(true);

    try {
      const [overviewData, camerasData] = await Promise.all([
        api.getOverview().catch(() => null),
        api.getCameras().catch(() => []),
      ]);

      if (overviewData) {
        setOverview(overviewData);
        setServerOnline(true);
      }
      if (Array.isArray(camerasData) && camerasData.length > 0) {
        setCameras(camerasData);
        setServerOnline(true);
      } else if (overviewData && Array.isArray(overviewData.cameras)) {
        setCameras(overviewData.cameras);
        setServerOnline(true);
      } else if (Array.isArray(camerasData)) {
        setCameras(camerasData);
        setServerOnline(true);
      }
    } catch (err) {
      console.warn("[Dashboard Sync Error]:", err);
      setServerOnline(false);
    } finally {
      isPollingRef.current = false;
      if (showIndicator) {
        setTimeout(() => setRefreshing(false), 500);
      }
    }
  }, []);

  // Mount + 1.5s Polling Loop
  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => {
      fetchData(false);
    }, 1500);

    return () => clearInterval(interval);
  }, [fetchData]);

  // Actions
  const handleRegisterCamera = async (payload) => {
    await api.registerCamera(payload);
    await fetchData(true);
  };

  const handleDeleteCamera = async (camId) => {
    await api.deleteCamera(camId);
    await fetchData(true);
  };

  const handleTogglePower = async (camId) => {
    await api.togglePower(camId);
    await fetchData(false);
  };

  const handleTogglePublic = async (camId, isPublic) => {
    await api.setPublicApproval(camId, isPublic);
    await fetchData(false);
  };

  const handleToggleOptions = async (camId, options) => {
    await api.setDisplayOptions(camId, options);
    await fetchData(false);
  };

  const handleRefresh = () => {
    if (refreshing) return;
    fetchData(true);
  };

  const navigateTo = (section) => {
    setActivePage(section);
    if (section !== "telemetry") {
      document.getElementById(section)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Metrics calculation with fallback
  const onlineCount = cameras.filter(
    (c) => c.active && (c.status === "ONLINE" || c.status === "Online")
  ).length;

  const peopleCount = cameras.reduce(
    (total, c) => total + (Number(c.people_count ?? c.people) || 0),
    0
  );

  const surgeWarnings = overview?.active_surges ?? cameras.filter(
    (c) => c.is_crowd || (c.crowd_probability || 0) > 0.65
  ).length;

  const peakCamera = cameras.reduce((highest, camera) => {
    const count = Number(camera.people_count ?? camera.people) || 0;
    const highestCount = Number(highest?.people_count ?? highest?.people) || 0;
    return count > highestCount ? camera : highest;
  }, null);

  const publicCameraCount = cameras.filter(
    (c) => c.approved_for_public || c.is_public || c.publicVisibility
  ).length;

  const gridClass = {
    "1": "camera-layout-1",
    "2": "camera-layout-2",
    "3": "camera-layout-3",
    auto: "camera-layout-auto",
  }[cameraLayout];

  return (
    <div className="min-h-screen bg-[#14191f] text-slate-200">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        onRegisterCamera={() => setModalOpen(true)}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      <main className="mx-auto max-w-[1600px] px-4 pb-10 pt-6 sm:px-6 lg:px-9">
        {activePage === "telemetry" ? (
          <ServerTelemetryDashboard onBackToGrid={() => navigateTo("surveillance")} />
        ) : (
          <>
        {/* HEADING & CONNECTION STATUS */}
        <section
          id="overview"
          className="mb-6 flex scroll-mt-24 flex-col justify-between gap-3 sm:flex-row sm:items-end"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`h-2 w-2 rounded-full ${serverOnline ? "bg-emerald-400" : "bg-rose-400 animate-ping"}`} />
              <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400">
                {serverOnline ? "Edge Brain Live Ingestion" : "Reconnecting to Edge Server..."}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
              {overview?.station_name || "Station Operations Control Center"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              className="flex items-center gap-1.5 rounded-lg border border-[#303943] bg-[#1a2027] px-3 py-1.5 text-xs text-slate-300 transition hover:bg-[#252e37] cursor-pointer"
            >
              <RefreshCw size={13} className={refreshing ? "animate-spin text-cyan-400" : ""} />
              <span>Sync Feeds</span>
            </button>
          </div>
        </section>

        {/* FIVE STAT CARDS */}
        <section className="stats-grid mb-7">
          <StatCard
            icon={Camera}
            label="Active feeds"
            value={`${overview?.online_cameras ?? onlineCount} / ${cameras.length}`}
            detail={`${cameras.length - (overview?.online_cameras ?? onlineCount)} Standby`}
            accent="cyan"
          />

          <StatCard
            icon={Users}
            label="Total pedestrians"
            value={(overview?.total_people_detected ?? overview?.total_pedestrians ?? peopleCount).toLocaleString()}
            detail="Live station headcount"
            accent="blue"
          />

          <StatCard
            icon={AlertTriangle}
            label="Surge warnings"
            value={overview?.active_surge_alerts_count ?? overview?.active_surges ?? surgeWarnings}
            detail={(overview?.active_surge_alerts_count ?? overview?.active_surges ?? surgeWarnings) > 0 ? "Immediate chokepoints" : "Normal traffic flow"}
            accent="amber"
          />

          <StatCard
            icon={MapPin}
            label="Peak checkpoint"
            value={overview?.highest_density_zone || overview?.peak_chokepoint_zone || peakCamera?.zone || peakCamera?.name || "Normal"}
            detail={
              peakCamera
                ? `${peakCamera.people_count ?? peakCamera.people ?? 0} pedestrians`
                : "No bottlenecks"
            }
            accent="violet"
          />

          <StatCard
            icon={Radio}
            label="Public broadcast"
            value={`${overview?.approved_public_cameras ?? overview?.public_cameras_approved ?? publicCameraCount} Feeds`}
            detail="Synced to Cloud Radar"
            accent="emerald"
          />
        </section>

        {/* CAMERA SECTION */}
        <section id="cameras" className="scroll-mt-24">
          {/* CAMERA TOOLBAR */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-200">
                Station Multi-Camera Grid
              </h2>
              <p className="mt-1 text-[10px] text-slate-400">
                {cameras.length} registered optical nodes · Real-time AI vision inference
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <span className="hidden text-[10px] text-slate-400 lg:block">
                Grid layout:
              </span>

              <CameraLayoutControls
                value={cameraLayout}
                onChange={setCameraLayout}
              />
            </div>
          </div>

          {/* CAMERA GRID */}
          <div
            className={`camera-grid-layout ${gridClass} ${
              refreshing ? "dashboard-refreshing" : ""
            }`}
          >
            {cameras.map((camera) => (
              <CameraCard
                key={camera.cam_id || camera.id}
                camera={camera}
                onTogglePower={handleTogglePower}
                onTogglePublic={handleTogglePublic}
                onToggleOptions={handleToggleOptions}
                onDelete={handleDeleteCamera}
              />
            ))}
          </div>

          {/* EMPTY STATE */}
          {cameras.length === 0 && (
            <div className="rounded-xl border border-[#29343d] bg-[#192028] px-6 py-14 text-center">
              <Camera size={28} className="mx-auto mb-3 text-slate-500" />
              <h3 className="text-sm font-medium text-slate-300">
                No CCTV Camera Feeds Registered
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Register a camera node (RTSP stream, IP camera, or webcam) to begin surveillance.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#294349] px-4 py-2 text-xs font-medium text-[#a8d9d9] transition hover:bg-[#34555c] cursor-pointer"
              >
                Register Camera
              </button>
            </div>
          )}
        </section>

          </>
        )}

        {/* FOOTER */}
        <footer className="mt-8 flex items-center justify-between border-t border-[#273039] pt-4">
          <div className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${serverOnline ? "bg-emerald-400" : "bg-amber-400"}`} />
            <span className="text-[10px] text-slate-400">
              Vigilo Multi-Camera Edge Brain · Local Station Control
            </span>
          </div>

          <span className="text-[10px] text-slate-400">
            {overview?.edge_node_id || "edge-node-01"}
          </span>
        </footer>
      </main>

      <RegisterCameraModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onRegister={handleRegisterCamera}
      />
    </div>
  );
}
